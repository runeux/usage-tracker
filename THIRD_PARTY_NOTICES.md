# Third-Party Notices

## Codex Reset Tracker

The read-only Codex endpoint adapter and normalization approach in `src/normalize.ts` and `src/provider.ts` are adapted from AyalX/codex-reset-tracker, commit `f42c407e8812ee06cbbfe926d4e16592ed6a3d16`.

Source: https://github.com/AyalX/codex-reset-tracker

MIT License

Copyright (c) 2026 AyalX (https://github.com/AyalX) and contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Codex reset announcements

Reset announcement data: https://tokenusage.dev/resets

The bot links to the original X post in each announcement sent to the owner's private chat and retrieves its text through the public [FxEmbed API](https://docs.fxembed.com/api/twitter/operations/2statusid/). When redisplaying reset data to others, include [Data: tokenusage.dev](https://tokenusage.dev/resets) in the same message or screen. Upstream coverage is limited to the monitor's recorded reset-related posts.

## OpenAI Codex CLI

The application uses the official `@openai/codex` package for authentication and account messages. It is distributed under Apache-2.0 by OpenAI: https://github.com/openai/codex/blob/main/LICENSE. Dependency license files remain included in their packages.
