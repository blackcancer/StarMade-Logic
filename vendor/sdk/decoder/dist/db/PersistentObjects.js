/**
 * @fileoverview StarLoader persistent object file parser
 *
 * Handles moddata/<mod>/persistent/<context>.smdat. The format is documented
 * by PersistentObjectUtil.java as repeated class-name blocks followed by JSON
 * object lines and terminated by "_end_".
 */
/**
 * Parses PersistentObjects for StarMade database object parsing.
 *
 * @param data - Input value for the parsePersistentObjects operation.
 * @returns The computed StarMade-Decoder value.
 */
export function parsePersistentObjects(data) {
    const text = typeof data === 'string'
        ? data
        : Buffer.from(data).toString('utf8');
    const lines = text.split(/\r?\n/).map(line => line.trim()).filter(line => line.length > 0);
    const entries = [];
    for (let i = 0; i < lines.length;) {
        const className = lines[i++];
        const objects = [];
        while (i < lines.length && lines[i] !== '_end_') {
            objects.push(JSON.parse(lines[i++]));
        }
        if (i >= lines.length || lines[i] !== '_end_') {
            throw new Error(`Unterminated persistent object block for ${className}`);
        }
        i++;
        entries.push({ className, objects });
    }
    return { entries };
}
/**
 * Writes PersistentObjects to the StarMade binary representation.
 *
 * @param file - Input value for the writePersistentObjects operation.
 * @returns The computed StarMade-Decoder value.
 */
export function writePersistentObjects(file) {
    const lines = [];
    for (const entry of file.entries) {
        lines.push(entry.className);
        for (const object of entry.objects) {
            lines.push(JSON.stringify(object));
        }
        lines.push('_end_');
    }
    return Buffer.from(lines.length > 0 ? `${lines.join('\n')}\n` : '', 'utf8');
}
