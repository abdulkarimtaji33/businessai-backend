import type { IdeaRepository } from '@/repositories/ideaRepository';
import type { BusinessReport } from '@/types/idea';
import { getOpenAIClient } from '@/lib/openai/client';
import { buildLogoPrompt } from '@/prompts/logo';
import { NotFoundError } from '@/errors';
import { config } from '@/config';
import logger from '@/lib/logger';

export class LogoService {
  constructor(private readonly ideaRepo: IdeaRepository) {}

  async generateLogo(ideaId: string): Promise<string> {
    // 1. Load idea
    const idea = await this.ideaRepo.findById(ideaId);
    if (!idea) throw new NotFoundError('Idea not found');

    let report: BusinessReport = {};
    try {
      report = JSON.parse(idea.report) as BusinessReport;
    } catch {
      // empty
    }

    // 2. Build logo prompt
    const prompt = buildLogoPrompt(idea, report);
    const openai = getOpenAIClient();

    logger.info({ ideaId, model: config.OPENAI_IMAGE_MODEL }, 'Generating logo');

    // 3. Call OpenAI images.generate
    const response = await openai.images.generate({
      model: config.OPENAI_IMAGE_MODEL,
      prompt,
      n: 1,
      size: '1024x1024',
      response_format: 'b64_json',
    });

    // 4. Get base64 image data
    const imageData = response.data;
    if (!imageData || imageData.length === 0) throw new Error('No image data returned from OpenAI');
    const b64 = imageData[0]?.b64_json;
    if (!b64) throw new Error('No b64_json in image response');

    // 5. Store as data URL
    const logoUrl = `data:image/png;base64,${b64}`;

    // 6. Update idea.logo_url in DB
    await this.ideaRepo.update(ideaId, { logo_url: logoUrl });

    // 7. Return logo URL
    return logoUrl;
  }
}
