const INDEX = "emails";
/** Elasticsearch's default cap on hits per query; enough for one user's search. */
const MAX_HITS = 10_000;

export interface SearchDoc {
  id: string;
  userId: string;
  recipient: string;
  subject: string;
}

/**
 * Full-text search over recipient and subject in Elasticsearch: prefix matching as you
 * type and typo tolerance. It only finds ids; Postgres still owns status, stars and
 * paging, so the index holds just the searchable text and never goes stale on a send.
 */
export function createSearchRepository(url: string) {
  async function es(path: string, init: RequestInit = {}) {
    const res = await fetch(new URL(path, url), {
      ...init,
      headers: { "Content-Type": "application/json", ...init.headers },
    });
    const body = (await res.json()) as Record<string, unknown>;
    if (!res.ok || body.errors)
      throw new Error(`elasticsearch ${path}: ${JSON.stringify(body).slice(0, 300)}`);
    return body;
  }

  const index = async (docs: SearchDoc[]) => {
    if (!docs.length) return;
    const lines = docs.flatMap(({ id, ...doc }) => [
      JSON.stringify({ index: { _index: INDEX, _id: id } }),
      JSON.stringify(doc),
    ]);
    // wait_for: a just-scheduled email is searchable as soon as the request returns.
    await es("/_bulk?refresh=wait_for", {
      method: "POST",
      headers: { "Content-Type": "application/x-ndjson" },
      body: `${lines.join("\n")}\n`,
    });
  };

  return {
    index,

    /** Creates the index on first run and fills it from `rows`; a no-op once it exists. */
    async ensure(rows: () => AsyncIterable<SearchDoc[]>) {
      if ((await fetch(new URL(`/${INDEX}`, url), { method: "HEAD" })).ok) return;
      await es(`/${INDEX}`, {
        method: "PUT",
        body: JSON.stringify({
          mappings: {
            properties: {
              userId: { type: "keyword" },
              recipient: { type: "search_as_you_type" },
              subject: { type: "search_as_you_type" },
            },
          },
        }),
      }).catch((error: Error) => {
        // Another instance created it first: it's doing the backfill.
        if (error.message.includes("resource_already_exists")) return;
        throw error;
      });
      for await (const chunk of rows()) await index(chunk);
    },

    async find(userId: string, q: string): Promise<string[]> {
      const fields = ["recipient", "subject"].flatMap((f) => [f, `${f}._2gram`, `${f}._3gram`]);
      const body = await es(`/${INDEX}/_search`, {
        method: "POST",
        body: JSON.stringify({
          size: MAX_HITS,
          _source: false,
          query: {
            bool: {
              filter: [{ term: { userId } }],
              // Prefix as you type, or the whole words with typos (a prefix query can't be fuzzy).
              should: [
                { multi_match: { query: q, type: "bool_prefix", fields } },
                { multi_match: { query: q, fields: ["recipient", "subject"], fuzziness: "AUTO" } },
              ],
              minimum_should_match: 1,
            },
          },
        }),
      });
      // eslint-disable-next-line no-underscore-dangle -- Elasticsearch's field name
      return (body.hits as { hits: { _id: string }[] }).hits.map((h) => h._id);
    },
  };
}

export type SearchRepository = ReturnType<typeof createSearchRepository>;
