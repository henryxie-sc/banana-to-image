# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **Children's Literacy Poster Generator** (儿童识字小报生成器) - a single-page web application that generates educational posters for children aged 5-9. The app uses the Nano Banana Pro AI model to create illustrated vocabulary learning materials based on user-specified themes.

## Architecture

### File Structure
```
├── index.html           # Main HTML structure
├── css/
│   └── style.css       # Application styles
├── js/
│   ├── app.js              # Main application logic and DOM handling
│   ├── api-client.js       # Nano Banana Pro API client wrapper
│   ├── prompt-engine.js    # Prompt generation engine with vocabulary libraries
│   └── storage.js          # localStorage management for history and API keys
└── ai_docs/
    └── api-nano-banana-pro.md  # API documentation reference
```

### Module Dependencies

The JavaScript modules have a clear dependency chain:
1. **storage.js** - Standalone utilities for localStorage and image download
2. **prompt-engine.js** - Standalone prompt generation logic
3. **api-client.js** - Depends on nothing, encapsulates API calls
4. **app.js** - Main orchestrator that uses all other modules

Modules are loaded via `<script>` tags in [index.html:145-148](index.html#L145-L148) in dependency order.

### Key Components

**Prompt Engine** ([prompt-engine.js](js/prompt-engine.js))
- Contains `SCENE_VOCABULARY` - predefined vocabulary for 8 themes (超市, 医院, 公园, 学校, 图书馆, 动物园, 游乐场, 交通工具)
- `generatePrompt(theme, title)` - Creates detailed image generation prompts with vocabulary labels
- `findVocabularyByTheme()` - Exact and fuzzy matching for theme lookup

**API Client** ([api-client.js](js/api-client.js))
- `NanoBananaClient` class encapsulates the Nano Banana Pro API
- `createTask()` - POST to create generation task
- `getTaskStatus()` - GET to poll task status
- `waitForResult()` - Polling loop with progress callbacks (2.5s interval, max 120 attempts ≈ 5 min)
- Base URL: `https://api.kie.ai/api/v1/jobs`

**Storage Manager** ([storage.js](js/storage.js))
- API key persistence in localStorage
- History management (max 50 records, newest first)
- `downloadImage()` - Handles cross-domain image download with fallback to new window

**Main App** ([app.js](js/app.js))
- DOM element caching in `elements` object
- Event-driven workflow: theme/title input → generate prompt → create API task → poll for result → save to history
- Progress indication with progress bar
- Iframe-based image display for cross-origin compatibility

## Development

### Running the Application

This is a static HTML/JS application. No build process required.

```bash
# Serve with any static file server
python -m http.server 8000
# or
npx serve
```

Then open http://localhost:8000 in a browser.

### Adding New Themes

To add a new vocabulary theme, edit [prompt-engine.js](js/prompt-engine.js):

```javascript
const SCENE_VOCABULARY = {
    // ... existing themes
    "新主题": {
        core: [{ pinyin: "pīn yīn", chinese: "汉字" }, ...],
        items: [...],
        env: [...]
    }
};
```

Add the theme name to the `<datalist>` in [index.html:23-32](index.html#L23-L32) for autocomplete support.

### API Integration Notes

- API Key is required (get from https://kie.ai/api-key)
- Stored in localStorage under `nano_banana_api_key`
- Authentication: `Authorization: Bearer YOUR_API_KEY`
- Polling interval: 2500ms (defined in `POLL_INTERVAL`)
- Task states: `waiting` → `success`|`fail`

### Cross-Origin Handling

The app uses an `<iframe>` for image display ([index.html:101](index.html#L101)) to handle cross-origin images that may have CORS restrictions. Download attempts fetch first, then fall back to opening in new window with user instructions.
