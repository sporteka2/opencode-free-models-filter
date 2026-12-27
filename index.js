// OpenCode Plugin: Free Models Filter
// Shows only free (cost=0) models in model search
// Based on analysis of tools.opencode.models() API

module.exports = {
  id: "free-models-filter",
  name: "Free Models Filter",
  version: "1.0.0",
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
        const freeModels = models.filter(model => {
          const cost = model.cost?.[0];
          // If no cost field, assume it might be free or unknown
          if (!cost) return true;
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

    // Provide filtered model list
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
      }
    };

    // Add a tool or command shortcut for accessing free models
    // We'll add it as a context property that can be accessed
    ctx.freeModelsFilter = {
      pluginId: this.id,
      list: ensureFreeModels,
      getFreeModel: async (providerId) => {
        const all = await ensureFreeModels();
        return all.find(m => m.providerID === providerId);
      }
    };

    console.log(`[free-models-filter] Plugin ready. ${ctx.freeModels ? 'filtering active' : 'error'}`);

    // Return cleanup function
    return () => {
      console.log("[free-models-filter] Plugin unloaded");
      ctx.freeModels = undefined;
      ctx.freeModelsFilter = undefined;
    };
  }
};