# OpenCode Free Models Filter Plugin

A OpenCode plugin that filters the model search to show only free (cost=0) models.

## Installation

1. Copy the `free-models-filter` folder to your OpenCode plugins directory:
   - Linux/macOS: `~/.opencode/plugins/free-models-filter/`
   - Windows: `%APPDATA%/opencode/plugins/free-models-filter/`

2. Restart OpenCode or reload the plugin

3. The plugin will automatically filter models to show only free ones

## How It Works

The plugin intercepts model listings from `tools.opencode.models()` and filters out paid models. Models are identified as "free" when their `cost` field has `input: 0` and `output: 0`.

## Free Models Currently Available

Based on API analysis, the following types of models are free:
- Nvidia Nemotron models (including Nemotron 3.5 Lightning 30B A3B)
- Other zero-cost models from various providers

## Usage

After installation, the plugin provides:
- `ctx.freeModels.list()` - returns list of free models
- `ctx.freeModels.getByProvider(providerId)` - gets a specific free model by provider
- `ctx.freeModels.count()` - counts free models

## Development

```bash
# Clone and set up
git clone https://github.com/your-username/opencode-free-models-filter.git
cd opencode-free-models-filter
npm install
```

## License

MIT