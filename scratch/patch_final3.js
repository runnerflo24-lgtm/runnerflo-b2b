const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, '..', 'Agent Workspace.html');
let html = fs.readFileSync(FILE, 'utf8');
let applied = 0;

function replace(label, oldStr, newStr) {
  if (html.includes(oldStr)) {
    html = html.split(oldStr).join(newStr);
    console.log('OK: ' + label);
    applied++;
  } else {
    console.log('MISS: ' + label);
  }
}

// Fix all visible LangSmith / Deep Agent / Managed Deep Agent UI strings
// These are inside JS string literals rendered to the user (chat bubble text, step labels)

replace('via Runnerflo AIeep Agent -> Runnerflo AI Manage Agent',
  `via Runnerflo AIeep Agent...`,
  `via Runnerflo AI Manage Agent...`
);

replace('LangSmith Managed Deep Agent label 1',
  `'⚡ Switching to LangSmith Managed Deep Agent (zero-credit path)...'`,
  `'⚡ Switching to Runnerflo Manage Agent (AI fallback path)...'`
);
replace('LangSmith Managed Deep Agent label 2',
  `'🤖 LangSmith Managed Deep Agent: Engaged'`,
  `'🤖 Runnerflo Manage Agent: Engaged'`
);
replace('LangSmith Managed Deep Agent label 3',
  `'Analyzing project codebase with LangSmith Managed Deep Agent...'`,
  `'Analyzing project codebase with Runnerflo Manage Agent...'`
);
replace('LangSmith Managed Deep Agent text 1',
  `'⚡ **Switching to LangSmith Managed Deep Agent (zero-credit path)...**\\nEquipped with code editing tools, file inspection, and LangSmith orchestration pipeline.\\n\\n'`,
  `'⚡ **Switching to Runnerflo Manage Agent (AI fallback path)...**\\nEquipped with code editing tools and file inspection.\\n\\n'`
);
replace('LangSmith Managed Deep Agent text 2',
  `'🤖 **LangSmith Managed Deep Agent is reasoning and updating code...**'`,
  `'🤖 **Runnerflo Manage Agent is reasoning and updating code...**'`
);

// Comments with LangSmith (not API routes) — these are in JS code comments
replace('LangSmith comment in inject API',
  `// Build injection prompt — Gemini LangSmith will rewrite/extend the SaaS with this API baked in`,
  `// Build injection prompt — Runnerflo AI will rewrite/extend the SaaS with this API baked in`
);
replace('LangSmith comment run agent',
  `// Run LangSmith Gemini agent to inject the code`,
  `// Run Runnerflo AI agent to inject the code`
);
replace('LangSmith comment user LLM engine',
  `// user's chosen LLM engine from the dock switch (defaults directly to Gemini via LangSmith)`,
  `// user's chosen LLM engine from the dock switch (defaults to Gemini via Runnerflo AI)`
);
replace('LangSmith comment orchestrate',
  `// ── If isNew: Orchestrate Gemini 3.8 Flash via LangSmith to generate UI/UX first ───`,
  `// ── If isNew: Orchestrate Gemini via Runnerflo AI to generate UI/UX first ───`
);
replace('LangSmith comment edit returned fallback',
  `console.warn('LangSmith edit returned fallback:', editRes);`,
  `console.warn('Runnerflo AI edit returned fallback:', editRes);`
);
replace('LangSmith comment edit-code error',
  `console.warn('LangSmith edit-code error:', editErr);`,
  `console.warn('Runnerflo AI edit-code error:', editErr);`
);
replace('LangSmith orchestration pipeline text',
  `and LangSmith orchestration pipeline.`,
  `and Runnerflo AI orchestration.`
);

fs.writeFileSync(FILE, html, 'utf8');
console.log('\nDone. ' + applied + ' patches applied.');
