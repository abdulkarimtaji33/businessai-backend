/**
 * SectionStreamParser
 *
 * Parses streaming OpenAI output that wraps each section in delimiters:
 *
 *   <<SECTION:executiveSummary>>
 *   { "title": "...", ... }
 *   <<END:executiveSummary>>
 *
 * This is simpler and more robust than brace-depth parsing: the model is
 * instructed to emit each section between explicit start/end markers, and
 * the parser emits a SectionChunk as soon as it sees the matching END tag.
 */

export interface SectionChunk {
  key: string;
  rawJson: string;
}

export class SectionStreamParser {
  private buffer = '';
  private currentKey: string | null = null;
  private sectionStart = 0;

  /**
   * Feed a new chunk of text from the stream.
   * Returns any sections that were completed within this chunk.
   */
  feed(chunk: string): SectionChunk[] {
    this.buffer += chunk;
    return this.extractCompleted();
  }

  /**
   * Signal end-of-stream. Returns any remaining complete section that may
   * have arrived without a trailing newline.
   */
  flush(): SectionChunk[] {
    return this.extractCompleted();
  }

  private extractCompleted(): SectionChunk[] {
    const results: SectionChunk[] = [];

    // Repeatedly scan the buffer for complete SECTION…END blocks
    while (true) {
      if (this.currentKey === null) {
        // Look for an opening tag: <<SECTION:key>>
        const openMatch = this.buffer.match(/<<SECTION:([^>]+)>>/);
        if (!openMatch || openMatch.index === undefined) break;

        this.currentKey = openMatch[1] ?? null;
        if (this.currentKey === null) break;
        // Content starts after the opening tag
        this.sectionStart = openMatch.index + openMatch[0].length;
      }

      // We have an open section — look for the matching end tag
      const endTag = `<<END:${this.currentKey}>>`;
      const endIdx = this.buffer.indexOf(endTag, this.sectionStart);
      if (endIdx === -1) break; // not arrived yet — wait for more chunks

      const rawJson = this.buffer.slice(this.sectionStart, endIdx).trim();
      results.push({ key: this.currentKey, rawJson });

      // Consume everything up to and including the end tag
      this.buffer = this.buffer.slice(endIdx + endTag.length);
      this.currentKey = null;
      this.sectionStart = 0;
    }

    return results;
  }
}
