// OpenCode Plugin: Free Models Filter
// Provides a tool `list_free_models` that lists only free (cost=0) models,
// hiding all paid models.
// Installed at: /home/user/.opencode/plugins/free-models-filter/index.js

module.exports = {
  id: "free-models-filter",
  name: "Free Models Filter",
  version: "1.1.0",
  description: "Filters model search to show only free (cost=0) models",

  setup: async (ctx) => {
    console.log("[free-models-filter] Plugin loaded - filtering models");

    // Cache for free models
    let freeModelsCache = null;
    let cacheTimestamp = 0;
    const CACHE_TIMEOUT = 60 * 1000; // 1 minute

    async function ensureFreeModels() {
      const now = Date.now();
      if (freeModelsCache && (now - cacheTimestamp < CACHE_TIMEOUT)) {
        return freeModelsCache;
      }

      try {
        // Get all models from the API
        const allModelsResult = await ctx.model.list();
        let models = [];

        // Handle different API response formats
        if (Array.isArray(allModelsResult)) {
          models = allModelsResult;
        } else if (allModelsResult && typeof allModelsResult === 'object') {
          models = allModelsResult.data || allModelsResult.models || [];
        }

        // Filter to only free models (cost input/output = 0)
        // A model is free if it has a cost object AND all cost values are 0.
        // Models without cost info are excluded (they are not confirmed free).
        const freeModels = models.filter(model => {
          const cost = model.cost?.[0];
          if (!cost) return false; // no cost info => exclude (not confirmed free)
          return cost.input === 0 && cost.output === 0;
        });

        freeModelsCache = freeModels;
        cacheTimestamp = now;
        return freeModels;
      } catch (e) {
        console.error("[free-models-filter] Error fetching models:", e);
        return [];
      }
    }

    // Register a tool `list_free_models` via ctx.tool.transform
    await ctx.tool.transform((editor) => {
      editor.add({
        name: "list_free_models",
        description:
          "List only the free models (cost input/output = 0). Use this to see which models are free and can be used without payment.",
        input: {
          type: "object",
          properties: {},
          required: [],
          additionalProperties: false,
        },
        async execute(args, context) {
          const freeModels = await ensureFreeModels();
          // Format as a list of model ids
          return {
            content: [
              {
                type: "text",
                text: freeModels.map(m => m.id).join("\n"),
              },
            ],
            metadata: { count: freeModels.length },
          };
        },
      });
    });

    // Also expose ctx.freeModels API for programmatic access
    ctx.freeModels = {
      async list() {
        return await ensureFreeModels();
      },

      async getByProvider(providerId) {
        const all = await ensureFreeModels();
        return all.find(m => m.providerID === providerId);
      },

      async count() {
        const all = await ensureFreeModels();
        return all.length;
      },
    };

    console.log("[free-models-filter] Plugin ready - list_free_models tool registered");

    // Return cleanup function
    return () => {
      console.log("[free-models-filter] Plugin unloaded");
      ctx.freeModels = undefined;
    };
  }
};
