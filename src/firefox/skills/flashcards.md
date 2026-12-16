# Flashcards

```webbrain-skill
{
  "summary": "Make interactive study flashcards from a page, lecture transcript, document or text the user provides.",
  "modes": ["ask", "act"],
  "intents": ["make_flashcards", "study_cards", "lecture_flashcards"]
}
```

Use the material the user identified. Read the current page with `read_page` and continue with its `continuationArgs` while `hasMore` is true. For a lecture on YouTube use `read_youtube_transcript`. For supplied text, use it directly. If the source is unavailable, explain what is missing. If you have only an excerpt, make its limits clear.

Write one brief question and a concise answer per card, testing one idea at a time. Start with fundamentals and work up to applications. Follow the requested number of cards, otherwise aim for 10–15 when the source supports that many. Avoid duplicates, invented details and hints that give away the answer.

WebBrain turns a Markdown table into interactive cards. Use exactly these two headers, even when the user speaks another language. Write the actual questions and answers in the user's language. Use one row per card, no numbering, and no surrounding code fence. Escape literal pipes within a cell.

| Front | Back |
| --- | --- |
| Question | Answer |

Replace the example row with the real study material. Start directly with the table and omit introductory text, card counts and closing remarks. The interface counts the rows. Only add a brief note if you need to flag a source limitation.
