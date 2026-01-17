#! /usr/bin/env sh
set -eux

claude --dangerously-skip-permissions --output-format text --verbose -p "@prd.json @devlog.txt \
1. Find the highest-priority feature to work on and work only on that feature. \
This should be the one YOU decide has the highest priority - not necessarily the first item in the list. \
2. Verify the feature using Chrome DevTools MCP: \
   - The dev server is already running at http://localhost:5173 \
   - Use take_snapshot to inspect the UI state \
   - Use click/fill to interact with the feature \
   - Confirm expected behavior before marking as passing. \
3. Update the PRD with the work that was done. \
4. Append your progress to the devlog.txt file. \
Use this to leave a note for the next person working in the codebase. \
5. Make a git commit of that feature. \
ONLY WORK ON A SINGLE FEATURE. \
If, while implementing the feature, you notice the PRD is complete, output <promise>COMPLETE</promise>.\
"
