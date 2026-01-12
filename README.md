
# natural-qa

Markdown-Driven Browser QA Automation (Stagehand-Powered).

## Install

```bash
npm install --save-dev natural-qa
```

## Setup

1. Create `natural-qa.config.json` in your project root:

```json
{
  "engine": "stagehand",
  "llm": {
    "provider": "openai",
    "model": "gpt-4o",
    "apiKeyEnv": "OPENAI_API_KEY"
  }
}
```

2. Add your tests in `tests/` folder as identifier `.md` files.

## Writing Tests

```markdown
# Test: Login

## Given
I am on https://example.com

## When
I click the "Login" button
I fill "Email" with env.EMAIL

## Then
I should see "Welcome"
```

## Run

```bash
npx natural-qa run
```
