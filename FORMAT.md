# The .not3 file

One UTF-8 JSON object represents one independent note. The filename ends in `.not3`. Browsers can use `application/json` when sharing it. Readers check the content, so Files can open a note even if a browser appends a different extension.

```json
{
  "format": "not3",
  "version": 1,
  "title": "Field notes",
  "body": "Pick a spot by the river.\n☐ Bring a sketchbook\n☐ Pack a thermos",
  "tag": "Ideas",
  "updatedAt": "2026-12-22T09:00:00.000Z"
}
```

| Field | Version 1 |
| --- | --- |
| `format` | Required string `not3` |
| `version` | Required number `1` |
| `title`, `body` | Required strings. At least one contains non-whitespace text. |
| `tag` | Project, Ideas, Personal, Work, Design or General. Defaults to General. |
| `updatedAt` | ISO 8601 timestamp written in UTC. Defaults to import time if omitted. |

The file carries no local ID, pin, trash flag, webhook, board geometry or pairing data. Readers ignore unrelated fields. They reject invalid files and unknown versions without changing existing notes.

Tabl3 maps the tag to a colour and combines title and body in an editable card. Longer notes use Tabl3’s Markdown document renderer. A card is an independent copy and cannot change the original file.
