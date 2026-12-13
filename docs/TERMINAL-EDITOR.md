# Display terminal editor

The dedicated Terminal inspector is available for Display blocks (native type
479). It edits the same raw text field as the project form. Text is not formatted,
normalized, executed or automatically committed by the editor. Apply uses the
existing document command history, and Save exports the exact stored text.
The optional simulation text input uses the same editing assistance.

## Recognized syntax

The source contract is StarMade-Open `e5a3b49`, specifically
`SendableSegmentController.DisplayReplace` and `ExpressionEvaluator`.

| Construct | Meaning |
|---|---|
| `[ADD]text` | Append to the target Display |
| `[DEL]1` | Delete UTF-16 units from the target |
| `[REPLACEFIRST]old[WITH]new` | First Java-pattern replacement |
| `[REPLACEALL]old[WITH]new` | All Java-pattern replacements |
| `[=]x + 1` | Arithmetic; `x` is the target Display's current numeric value |
| `[set:name=value]` | Define an entity Display variable |
| `[unset:name]` | Remove an entity Display variable |

Operation prefixes must start at the beginning of the source text and are case
insensitive. An embedded `[ADD]` is ordinary text; it is not an invented second
instruction. Variable tags can appear within the resulting text. `[WITH]` is
suggested only inside a replacement operation.

Expression functions are `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `atan2`,
`abs`, `round`, `floor`, `ceil`, `sqrt`, `min`, `max`, `pow`, `mod`, and `clamp`.
Angles use degrees. `clamp(min, max)` clamps the current target value `x`;
it does not accept three arguments. Constants are `pi` and `e`. Syntax follows
the actual native parser, including its one exponent operation per power term,
256-character expression limit and 32-level nesting limit.

Recognition distinguishes three diagnostic scopes:

- **Syntax:** incomplete expressions, missing delimiters, integer format/range,
  unknown function names and invalid argument structure.
- **Context:** a variable must be defined and numeric when executed, or a
  negative deletion count depends on the current target text.
- **Simulation:** Java regex/capture replacement and non-ASCII identifiers or
  digits require native validation. These warnings do not declare valid native
  constructs syntactically invalid. Full Java regex validation is not implemented.

The structural expression checker never evaluates the expression. For example,
`1/0` has valid grammar even though its non-finite result is rejected at runtime.
Unknown custom variable values are not guessed. Unknown bracketed text is kept as
literal text rather than classified as an invalid command or a supported style tag.
This editor does not promise full native formatting-tag recognition.

## Interaction and accessibility

- Type `[` or an expression identifier to show contextual suggestions.
- **Ctrl+Space** (or Meta+Space) explicitly opens completions.
- **Up/Down** selects an entry; **Enter** inserts it; **Escape** closes it.
- **Tab** closes the list and retains ordinary focus navigation.
- Suggestions can also be selected with the mouse or the Complete button.
- The existing textarea remains the only editing control and form field.
  The colored overlay is hidden from accessibility APIs; the suggestion list uses
  listbox/option roles and `aria-activedescendant` while the textarea keeps focus.
- A read-only or disabled textarea can be colorized but never receives completions.
- IME composition keys are not intercepted. Unrelated keyboard shortcuts are left
  to the browser/application.

Native `insertText` editing is used where available to preserve browser Ctrl+Z.
The fallback uses `setRangeText` and an ordinary bubbling `input` event; browser
undo-stack preservation is not guaranteed in that fallback environment.
Suggestions never bypass the field's maximum text length. Highlighting, messages
and completion labels are inserted with text-only DOM APIs.

## Host contract

`createTerminalEditor(textarea, {getVariables, label})` returns:

- `setEnabled(boolean)`: activate assistance only for type 479.
- `refresh()`: redraw after the host assigns a new raw value and close stale
  completions. During simulation updates, the host skips refresh of a focused
  editable field so the user's completion list and buffer remain stable.
- `dispose()`: remove the wrapper/listeners and restore original ARIA attributes.

`getVariables` returns the current entity's available variable names. Local
`[set:...]` declarations also contribute names. Values are never evaluated.
Read-only rendered text, initial project text and transient simulation fixture
text remain separate concerns.

## Qualification

`test/terminal-syntax.test.js` and `test/terminal-editor.test.js` assert grammar,
independent native inventories, raw-text preservation, form identity, safe DOM,
keyboard/mouse behavior, read-only state, maxlength, and insertion events.
The source-oracle recipe compares the function inventory and command markers to
Java files in `/srv/dev/StarMade-Open` and records their SHA256 fingerprints.
Browser acceptance checks native Ctrl+Z, Apply/Save, document Undo/Redo, and overlay
font/padding alignment. These are editor qualifications, not in-game execution
certification or a promise that every runtime command will succeed.
