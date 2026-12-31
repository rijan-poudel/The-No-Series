import {
  McpServer,
  ResourceTemplate,
} from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import {
  bankRecordById,
  bankRecords,
  catalogVersion,
  coverageLabels,
  coverageStateLabels,
  productKeys,
} from "../data/market.ts";
import { depositTerms, feePriorities, type Priority } from "../domain/picks.ts";
import {
  compareBanks,
  compareCards,
  compareFixedDeposits,
  compareMobile,
  compareSavings,
  coverage,
  estimateUsage,
  findBest,
  findBranches,
  findByLocation,
  getBank,
  getFeeBreakdown,
  listBanks,
  listFees,
  liveNoticeData,
  loadRelease,
  methodologyDetail,
  search,
  snapshot,
  sources,
  status,
} from "./service.ts";
import { mcpInstructions, mcpServerInfo } from "./manifest.ts";

type Json = Record<string, unknown>;

function ok(data: Json, summary?: string) {
  return {
    content: [
      {
        type: "text" as const,
        text: summary ?? JSON.stringify(data, null, 2),
      },
    ],
    structuredContent: data,
  };
}

function fail(message: string, hint?: string) {
  return {
    isError: true,
    content: [
      {
        type: "text" as const,
        text: message + (hint ? "\n" + hint : ""),
      },
    ],
  };
}

const bankArg = z
  .string()
  .min(1)
  .max(120)
  .describe(
    "Bank id, English name or acronym. Use money_list_banks to discover ids.",
  );
const productArg = z.enum(productKeys).describe("Retail product category.");

const coverageProducts = [...productKeys];

export function createMoneyServer(options: { demo?: boolean } = {}) {
  const server = new McpServer(
    {
      name: mcpServerInfo.name,
      title: mcpServerInfo.title,
      version: mcpServerInfo.version,
    },
    {
      capabilities: {
        tools: {},
        resources: {},
        prompts: {},
        logging: {},
      },
      instructions: mcpInstructions,
    },
  );

  const tool = (
    name: string,
    title: string,
    description: string,
    inputSchema: z.ZodRawShape,
    handler: (args: Record<string, unknown>) => unknown,
    readOnly = true,
  ) => {
    server.registerTool(
      name,
      {
        title,
        description,
        inputSchema,
        annotations: {
          title,
          readOnlyHint: readOnly,
          destructiveHint: false,
          idempotentHint: true,
          openWorldHint: false,
        },
      },
      (async (args: Record<string, unknown>) => handler(args)) as never,
    );
  };

  tool(
    "money_get_status",
    "Status and freshness",
    "Return catalog version, institution counts, product coverage, check dates, approved-offer readiness and evidence rules.",
    {},
    async () => ok((await status({ demo: options.demo })) as unknown as Json),
  );

  tool(
    "money_list_banks",
    "List or search every institution",
    "List all registered Class A commercial banks, Class B development banks, Class C finance companies, and major multi-city cooperatives with mobile banking. Filter by name/acronym, class, product or whether data exists.",
    {
      query: z
        .string()
        .max(100)
        .optional()
        .describe("Name, acronym or partial query."),
      kind: z
        .enum(["commercial", "development", "finance", "cooperative"])
        .optional()
        .describe("Institution class."),
      product: productArg.optional(),
      hasData: z
        .boolean()
        .optional()
        .describe(
          "Only banks with a decoded or observed reading for the chosen product.",
        ),
      limit: z
        .number()
        .int()
        .min(1)
        .max(250)
        .optional()
        .describe("Default 100."),
    },
    (args) =>
      ok(
        listBanks({
          query: args.query as string | undefined,
          kind: args.kind as
            | "commercial"
            | "development"
            | "finance"
            | "cooperative"
            | undefined,
          product: args.product as
            (typeof coverageProducts)[number] | undefined,
          hasData: args.hasData as boolean | undefined,
          limit: args.limit as number | undefined,
        }) as unknown as Json,
      ),
  );

  tool(
    "money_find_by_location",
    "Find banks, finance companies, and cooperatives near a city or district",
    "Match registered institutions to a city, district, or province in Nepal using NCHL-IPS branch records, head offices, published cooperative service centers, and licensed working areas.",
    {
      location: z
        .string()
        .min(2)
        .max(80)
        .describe(
          "City, district, or province (e.g. Pokhara, Kailali, Jhapa, Nawalpur, Kathmandu).",
        ),
    },
    (args) => ok(findByLocation(args.location as string) as unknown as Json),
  );

  tool(
    "money_get_bank",
    "One bank, complete profile",
    "Resolve a bank by id, English name or acronym. Returns register facts, product coverage, every decoded fee, fixed-deposit observations, other published terms, official sources and explicit gaps. This is the most complete per-bank answer.",
    { bank: bankArg },
    (args) => {
      const outcome = getBank(args.bank as string);
      if (!outcome.ok || !outcome.data)
        return fail(outcome.error ?? "Bank not found.", outcome.hint);
      return ok(outcome.data as unknown as Json);
    },
  );

  tool(
    "money_get_fee_breakdown",
    "Cost breakdown by product",
    "Return the line-item cost breakdown for one bank, optionally scoped to savings, fixed deposits, dollar cards or mobile banking. Missing products remain explicit gaps, never zero.",
    { bank: bankArg, product: productArg.optional() },
    (args) => {
      const outcome = getFeeBreakdown(
        args.bank as string,
        args.product as (typeof coverageProducts)[number] | undefined,
      );
      if (!outcome.ok || !outcome.data)
        return fail(outcome.error ?? "Bank not found.", outcome.hint);
      return ok(outcome.data as unknown as Json);
    },
  );

  tool(
    "money_list_fees",
    "Search normalized fee events",
    "List normalized dollar-card and mobile-banking fee events from decoded schedules. Filter by bank, product, event, channel or unit. Amounts keep their published unit.",
    {
      bank: bankArg.optional(),
      product: z.enum(["dollar-cards", "mobile-banking"]).optional(),
      event: z
        .enum([
          "issuance",
          "reload",
          "payment",
          "renewal",
          "registration",
          "annual",
          "pin-reset",
          "scheduled",
          "other",
        ])
        .optional(),
      channel: z.string().max(40).optional(),
      unit: z.enum(["NPR", "USD", "percent"]).optional(),
      limit: z.number().int().min(1).max(500).optional(),
    },
    (args) =>
      ok(
        listFees({
          bank: args.bank as string | undefined,
          product: args.product as
            "dollar-cards" | "mobile-banking" | undefined,
          event: args.event as never,
          channel: args.channel as string | undefined,
          unit: args.unit as "NPR" | "USD" | "percent" | undefined,
          limit: args.limit as number | undefined,
        }) as unknown as Json,
      ),
  );

  tool(
    "money_compare_banks",
    "Side-by-side bank comparison",
    "Compare 2–5 banks across all four products or one product. Each column carries its coverage state, value, source and edition. Banks with gaps stay in the output.",
    {
      banks: z.array(bankArg).min(2).max(5),
      product: productArg.optional(),
    },
    (args) => {
      const outcome = compareBanks(
        args.banks as string[],
        args.product as (typeof coverageProducts)[number] | undefined,
      );
      if (!outcome.ok || !outcome.data)
        return fail(outcome.error ?? "Comparison unavailable.", outcome.hint);
      return ok(outcome.data as unknown as Json);
    },
  );

  tool(
    "money_compare_savings",
    "Compare savings accounts",
    "Return named NPR savings accounts with annual rate, minimum balance, below-minimum fee, sources and an optional balance-fit check. Every bank without a reading is listed separately, so gaps cannot be mistaken for zero.",
    {
      banks: z.array(bankArg).max(37).optional(),
      balance: z
        .string()
        .max(30)
        .regex(/^(?:0|[1-9]\d{0,10})(?:\.\d{1,2})?$/)
        .optional()
        .describe("Planned NPR balance as a plain decimal string."),
      filter: z.enum(["fits", "short", "unknown", "all"]).optional(),
    },
    (args) => {
      const outcome = compareSavings({
        banks: args.banks as string[] | undefined,
        balance: args.balance as string | undefined,
        filter: args.filter as "fits" | "short" | "unknown" | "all" | undefined,
      });
      return ok(outcome as unknown as Json);
    },
  );

  tool(
    "money_compare_mobile_banking",
    "Compare mobile banking fees",
    "Compare decoded registration, annual, PIN reset and other mobile banking charges. Banks without a decoded schedule are listed as gaps, not free.",
    { banks: z.array(bankArg).max(37).optional() },
    (args) =>
      ok(
        compareMobile({
          banks: args.banks as string[] | undefined,
        }) as unknown as Json,
      ),
  );

  tool(
    "money_compare_dollar_cards",
    "Compare dollar card fees",
    "Compare decoded dollar-card issuance, reload, payment and renewal charges with their scope and source. Undecoded banks remain gaps.",
    {
      banks: z.array(bankArg).max(37).optional(),
      form: z.enum(["virtual", "physical"]).optional(),
      channel: z.enum(["app", "branch", "counter"]).optional(),
      reloads: z.number().int().min(0).max(120).optional(),
      payments: z.number().int().min(0).max(500).optional(),
      avgUsd: z.number().min(0).max(500).optional(),
    },
    (args) =>
      ok(
        compareCards({
          banks: args.banks as string[] | undefined,
          form: args.form as "virtual" | "physical" | undefined,
          channel: args.channel as "app" | "branch" | "counter" | undefined,
          reloads: args.reloads as number | undefined,
          payments: args.payments as number | undefined,
          avgUsd: args.avgUsd as number | undefined,
        }) as unknown as Json,
      ),
  );

  tool(
    "money_compare_fixed_deposits",
    "Fixed-deposit rates and reviewed estimates",
    "Run the reviewed fixed-deposit engine for an amount, term and payout. Separately return dated official-notice observations for every bank. Observed rows are pending review and must not be described as ranked winners.",
    {
      amount: z
        .string()
        .max(30)
        .regex(
          /^(?:\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})+,\d{3}|\d{1,11})(?:\.\d{1,2})?$/,
        )
        .optional()
        .describe(
          "Positive NPR amount, plain or lakh/crore grouped. Default 100000.",
        ),
      months: z.number().int().min(1).max(120).optional(),
      payout: z.enum(["any", "maturity", "quarterly"]).optional(),
      customer: z.enum(["individual", "institutional"]).optional(),
      includeObserved: z.boolean().optional(),
      demo: z
        .boolean()
        .optional()
        .describe("Use fictional fixture offers for tool testing."),
    },
    async (args) => {
      const outcome = await compareFixedDeposits({
        amount: args.amount as string | undefined,
        months: args.months as number | undefined,
        payout: args.payout as "any" | "maturity" | "quarterly" | undefined,
        customer: args.customer as "individual" | "institutional" | undefined,
        includeObserved: args.includeObserved as boolean | undefined,
        demo: (args.demo as boolean | undefined) ?? options.demo,
      });
      if (!outcome.ok)
        return fail(outcome.error ?? "Invalid scenario.", outcome.hint);
      return ok(outcome as unknown as Json);
    },
  );

  tool(
    "money_find_best",
    "Reviewed leaders for a use",
    "Return reviewed leaders and rows for a fixed-deposit term and payout, or a dollar-card fee and form. If the release has no approved offers, says so and optionally returns unreviewed observations explicitly labelled.",
    {
      product: z.enum(["fixed-deposits", "dollar-cards"]),
      term: z.number().int().min(3).max(24).optional(),
      payout: z.enum(["maturity", "quarterly"]).optional(),
      fee: z.enum(feePriorities).optional(),
      form: z.enum(["virtual", "physical"]).optional(),
      includeObserved: z.boolean().optional(),
    },
    async (args) => {
      const product = args.product as "fixed-deposits" | "dollar-cards";
      let choice: Priority;
      if (product === "fixed-deposits") {
        const term = (args.term as number | undefined) ?? 12;
        const payout =
          (args.payout as "maturity" | "quarterly" | undefined) ?? "maturity";
        if (!depositTerms.includes(term as (typeof depositTerms)[number]))
          return fail(
            "Term must be one of " + depositTerms.join(", ") + ".",
            "Use money_compare_fixed_deposits for arbitrary month values.",
          );
        choice = {
          product,
          term: term as (typeof depositTerms)[number],
          payout,
        };
      } else {
        choice = {
          product,
          fee:
            (args.fee as (typeof feePriorities)[number] | undefined) ??
            "issuance",
          form: (args.form as "virtual" | "physical" | undefined) ?? "virtual",
        };
      }
      return ok(
        (await findBest({
          ...choice,
          includeObserved: args.includeObserved as boolean | undefined,
          demo: options.demo,
        })) as unknown as Json,
      );
    },
  );

  tool(
    "money_estimate_usage_cost",
    "Estimate a year of everyday fees",
    "Estimate annual domestic off-us ATM withdrawal fees and optional mobile banking renewal for one bank. A null subtotal means the source reading has no usable amount, not zero.",
    {
      bank: bankArg,
      withdrawals: z.number().int().min(0).max(365).optional(),
      indiaWithdrawals: z.number().int().min(0).max(50).optional(),
      includeMobileRenewal: z.boolean().optional(),
      includeDebit: z.boolean().optional(),
      includeEcom: z.boolean().optional(),
      pinResets: z.number().int().min(0).max(10).optional(),
      everyday: z.boolean().optional(),
    },
    (args) => {
      const outcome = estimateUsage({
        bank: args.bank as string,
        withdrawals: args.withdrawals as number | undefined,
        indiaWithdrawals: args.indiaWithdrawals as number | undefined,
        includeMobileRenewal: args.includeMobileRenewal as boolean | undefined,
        includeDebit: args.includeDebit as boolean | undefined,
        includeEcom: args.includeEcom as boolean | undefined,
        pinResets: args.pinResets as number | undefined,
        everyday: args.everyday as boolean | undefined,
      });
      if (!outcome.ok)
        return fail(outcome.error ?? "Estimate unavailable.", outcome.hint);
      return ok(outcome as unknown as Json);
    },
  );

  tool(
    "money_search_branches",
    "Search bank branches",
    "Search 5,953 NCHL-IPS branch records by bank, branch name or code. A listed branch does not establish opening hours or services.",
    {
      bank: bankArg.optional(),
      query: z.string().max(100).optional(),
      page: z.number().int().min(1).max(10000).optional(),
    },
    (args) => {
      const outcome = findBranches({
        bank: args.bank as string | undefined,
        query: args.query as string | undefined,
        page: args.page as number | undefined,
      });
      if (!outcome.ok)
        return fail(outcome.error ?? "Search unavailable.", outcome.hint);
      return ok(outcome as unknown as Json);
    },
  );

  tool(
    "money_get_coverage",
    "Coverage matrix",
    "Return the complete 37-bank coverage matrix for the four retail products, or one bank's coverage entries with state labels. Use it to audit what is missing.",
    { bank: bankArg.optional(), product: productArg.optional() },
    (args) => {
      const outcome = coverage({
        bank: args.bank as string | undefined,
        product: args.product as (typeof coverageProducts)[number] | undefined,
      });
      if (!outcome.ok) return fail(outcome.error ?? "Coverage unavailable.");
      return ok(outcome as unknown as Json);
    },
  );

  tool(
    "money_get_sources",
    "Official source directory",
    "Return official bank publisher, tariff, card, notice, savings and branch links, deduplicated per bank, or a specific reviewed citation detail when product and citationId are provided.",
    {
      bank: bankArg.optional(),
      product: z.enum(["fixed-deposits", "dollar-cards"]).optional(),
      citationId: z.string().min(1).max(120).optional(),
    },
    async (args) => {
      const outcome = await sources({
        bank: args.bank as string | undefined,
        product: args.product as "fixed-deposits" | "dollar-cards" | undefined,
        citationId: args.citationId as string | undefined,
        demo: options.demo,
      });
      if (!outcome.ok) return fail(outcome.error ?? "Sources unavailable.");
      return ok(outcome as unknown as Json);
    },
  );

  tool(
    "money_get_live_notices",
    "Checked fixed-deposit notices",
    "Return the fixed-deposit official notice source list and live notice readings for checked banks (optionally filtered by bank or term in months).",
    {
      bank: z.string().min(1).max(40).optional(),
      term: z.number().int().min(3).max(24).optional(),
    },
    async (args) => {
      const outcome = await liveNoticeData({
        bank: args.bank as string | undefined,
        term: args.term as number | undefined,
      });
      return ok(outcome as unknown as Json);
    },
  );

  tool(
    "money_get_methodology",
    "Calculation and review method",
    "Return the versioned methodology used for eligibility, freshness, rounding, withholding and ranking.",
    {},
    () => ok(methodologyDetail() as unknown as Json),
  );

  tool(
    "money_search",
    "Search banks, fees and terms",
    "Free-text search across bank names, decoded fee events and official source labels. Use it when the exact bank id or product is unknown.",
    {
      query: z.string().min(1).max(100),
      limit: z.number().int().min(1).max(100).optional(),
    },
    (args) => {
      const outcome = search({
        query: args.query as string,
        limit: args.limit as number | undefined,
      });
      if (!outcome.ok || !outcome.data)
        return fail(outcome.error ?? "Search unavailable.");
      return ok(outcome.data as unknown as Json);
    },
  );

  tool(
    "money_get_catalog",
    "Full machine-readable catalog",
    "Return the complete snapshot: summary, coverage matrix, all banks, all decoded fees and all official sources. Prefer narrower tools for normal answers.",
    {},
    () => ok(snapshot() as unknown as Json),
  );

  // Resources: stable URIs for agents that prefer pull-based context.
  const resource = (
    name: string,
    uri: string,
    title: string,
    description: string,
    read: () => unknown | Promise<unknown>,
    mimeType = "application/json",
  ) => {
    server.registerResource(
      name,
      uri,
      { title, description, mimeType },
      (async () => {
        const value = await read();
        return {
          contents: [
            {
              uri,
              mimeType,
              text:
                typeof value === "string"
                  ? value
                  : JSON.stringify(value, null, 2),
            },
          ],
        };
      }) as never,
    );
  };

  resource(
    "catalog-summary",
    "money://catalog/summary",
    "Catalog summary",
    "Institution counts, product coverage, check dates and release readiness.",
    () => status({ demo: options.demo }),
  );
  resource(
    "catalog-banks",
    "money://catalog/banks",
    "All banks",
    "Every registered bank with coverage and completeness.",
    () => snapshot().banks,
  );
  resource(
    "catalog-coverage",
    "money://catalog/coverage",
    "Coverage matrix",
    "Complete product coverage for all 37 banks.",
    () => coverage(),
  );
  resource(
    "catalog-fees",
    "money://catalog/fees",
    "All decoded fees",
    "Every normalized dollar-card and mobile-banking fee event.",
    () => snapshot().fees,
  );
  resource(
    "catalog-sources",
    "money://catalog/sources",
    "Official source directory",
    "Deduplicated official links for every bank.",
    () => snapshot().sources,
  );
  resource(
    "catalog-methodology",
    "money://catalog/methodology",
    "Methodology",
    "Versioned calculation and review rules.",
    () => methodologyDetail(),
  );
  resource(
    "guide",
    "money://guide",
    "Agent guide",
    "How to use this server safely and which tools to call.",
    () => mcpInstructions,
    "text/markdown",
  );

  server.registerResource(
    "bank",
    new ResourceTemplate("money://bank/{id}", {
      list: async () => ({
        resources: bankRecords.map((record) => ({
          uri: "money://bank/" + record.bank.id,
          name: record.bank.name,
          title: record.bank.name,
          description:
            "Complete cost breakdown and coverage for " +
            record.bank.name +
            ".",
          mimeType: "application/json",
        })),
      }),
      complete: {
        id: (value) =>
          bankRecords
            .filter((record) => record.bank.id.startsWith(value.toLowerCase()))
            .map((record) => record.bank.id),
      },
    }),
    {
      title: "Bank record",
      description:
        "Complete per-bank cost breakdown, coverage, observations and official sources.",
      mimeType: "application/json",
    },
    (async (uri: URL, variables: Record<string, string | string[]>) => {
      const id = String(variables.id ?? "");
      const record = bankRecordById.get(id);
      if (!record) throw new Error("Unknown bank id: " + id);
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: "application/json",
            text: JSON.stringify(getBank(id).data, null, 2),
          },
        ],
      };
    }) as never,
  );

  // Prompts encode the safe answer shape for common tasks.
  server.registerPrompt(
    "review-bank-costs",
    {
      title: "Review one bank's costs",
      description:
        "Evidence-aware cost review for a single bank, including gaps and official links.",
      argsSchema: {
        bank: z.string().describe("Bank id or name."),
      },
    },
    ({ bank }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Use money_get_bank for "${bank}". Then write a concise cost review with these sections: coverage summary; savings account (rate, minimum balance, below-minimum fee); 12-month fixed deposit (observed vs reviewed state); dollar card fees by event and scope; mobile banking fees by event and basis; other published terms; official sources. Mark every gap explicitly and never turn a missing value into zero. Finish with the three most important catches.`,
          },
        },
      ],
    }),
  );

  server.registerPrompt(
    "choose-savings-account",
    {
      title: "Shortlist savings accounts",
      description:
        "Compare savings rates and minimum balances for a balance without treating gaps as zero.",
      argsSchema: {
        balance: z
          .string()
          .optional()
          .describe("Planned NPR balance; omit to list all captured accounts."),
      },
    },
    ({ balance }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Call money_compare_savings${balance ? ` with balance "${balance}"` : ""}. Explain that rates are point-in-time notice readings. Separate accounts whose minimum balance fits from those that do not and from minimums not shown in the current source reading. Cite the bank rate and account-term sources. Do not call the highest rate a recommendation.`,
          },
        },
      ],
    }),
  );

  server.registerPrompt(
    "check-fixed-deposit",
    {
      title: "Check a fixed-deposit rate",
      description:
        "Compare reviewed offers and dated observations for a term and payout.",
      argsSchema: {
        amount: z.string().optional(),
        months: z.string().optional(),
        payout: z.enum(["maturity", "quarterly", "any"]).optional(),
      },
    },
    ({ amount, months, payout }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Call money_compare_fixed_deposits with amount ${amount ?? "100000"}, months ${months ?? "12"}, payout ${payout ?? "maturity"}. Present reviewed offers and observed notice rows in separate groups. Say clearly when observed rows await independent review, list the applicable term band, payout and source date, and never merge observed rows into a ranking.`,
          },
        },
      ],
    }),
  );

  server.registerPrompt(
    "audit-coverage",
    {
      title: "Audit market coverage",
      description:
        "Report exactly which banks have decoded, observed or missing data.",
      argsSchema: {
        product: z.enum(productKeys).optional(),
      },
    },
    ({ product }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Call money_get_coverage${product ? ` with product "${product}"` : ""}. Report counts by state and name the banks in each gap state. Distinguish "not captured" from "source unavailable" and "row missing". Do not imply that an unlisted amount is zero.`,
          },
        },
      ],
    }),
  );

  server.registerPrompt(
    "explain-fee",
    {
      title: "Explain a published fee",
      description:
        "Explain one fee event with its scope, basis, catch and source.",
      argsSchema: {
        bank: z.string(),
        product: z.enum(["dollar-cards", "mobile-banking"]).optional(),
        event: z.string().optional(),
      },
    },
    ({ bank, product, event }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Call money_get_fee_breakdown for "${bank}"${product ? ` and product "${product}"` : ""}. Find the requested event${event ? ` "${event}"` : ""}. State the amount, unit, scope, per-account or per-card basis, edition, section and source URL. If the event is not decoded, say it is a coverage gap rather than free.`,
          },
        },
      ],
    }),
  );

  return server;
}
