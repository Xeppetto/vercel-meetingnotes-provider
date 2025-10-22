/**
 * LLM 요약 서비스
 * Claude 또는 OpenAI API를 사용하여 회의록을 요약
 */

import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import { validateEnvVars } from '@/lib/utils';

// Claude 클라이언트 (선택적)
let anthropic: Anthropic | null = null;
if (process.env.ANTHROPIC_API_KEY) {
  anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });
}

// OpenAI 클라이언트 (선택적)
let openai: OpenAI | null = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

/**
 * 요약 프롬프트 생성
 */
function createSummaryPrompt(transcript: string): string {
  return `다음은 회의 전사 내용입니다. 이 내용을 바탕으로 아래 형식에 맞춰 요약해주세요.

[회의 전사 내용]
${transcript}

[요약 형식]
1. 회의 주제
2. 주요 논의 사항 (3-5개의 핵심 포인트)
3. 결정 사항 및 액션 아이템
4. 다음 단계

간결하고 명확하게 작성해주세요.`;
}

/**
 * Claude API를 사용한 요약
 */
async function summarizeWithClaude(transcript: string): Promise<string> {
  if (!anthropic) {
    throw new Error('Claude API 키가 설정되지 않았습니다.');
  }

  try {
    console.log('[Summarization] Using Claude API');

    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2000,
      messages: [
        {
          role: 'user',
          content: createSummaryPrompt(transcript),
        },
      ],
    });

    const textContent = message.content.find((block) => block.type === 'text');
    if (!textContent || textContent.type !== 'text') {
      throw new Error('Claude API 응답에 텍스트가 없습니다.');
    }

    return textContent.text;
  } catch (error) {
    console.error('[Summarization] Claude API error:', error);
    throw new Error(`Claude 요약 실패: ${error instanceof Error ? error.message : '알 수 없는 오류'}`);
  }
}

/**
 * OpenAI API를 사용한 요약
 */
async function summarizeWithOpenAI(transcript: string): Promise<string> {
  if (!openai) {
    throw new Error('OpenAI API 키가 설정되지 않았습니다.');
  }

  try {
    console.log('[Summarization] Using OpenAI API');

    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: '당신은 회의록을 요약하는 전문가입니다. 주어진 전사 내용을 간결하고 명확하게 요약해주세요.',
        },
        {
          role: 'user',
          content: createSummaryPrompt(transcript),
        },
      ],
      max_tokens: 2000,
      temperature: 0.3,
    });

    const summary = completion.choices[0]?.message?.content;
    if (!summary) {
      throw new Error('OpenAI API 응답에 내용이 없습니다.');
    }

    return summary;
  } catch (error) {
    console.error('[Summarization] OpenAI API error:', error);
    throw new Error(`OpenAI 요약 실패: ${error instanceof Error ? error.message : '알 수 없는 오류'}`);
  }
}

/**
 * 회의록 요약
 * @param transcript 전사 내용
 * @param model 사용할 모델 ('claude' 또는 'openai', 기본값은 'claude')
 */
export async function summarizeTranscript(
  transcript: string,
  model: 'claude' | 'openai' = 'claude'
): Promise<{ content: string; modelUsed: string }> {
  try {
    console.log(`[Summarization] Starting summarization with model: ${model}`);

    // 전사 내용이 너무 짧으면 요약하지 않음
    if (transcript.length < 100) {
      throw new Error('전사 내용이 너무 짧아 요약할 수 없습니다.');
    }

    let summary: string;
    let actualModel: string;

    if (model === 'claude' && anthropic) {
      summary = await summarizeWithClaude(transcript);
      actualModel = 'claude-3-5-sonnet-20241022';
    } else if (model === 'openai' && openai) {
      summary = await summarizeWithOpenAI(transcript);
      actualModel = 'gpt-4-turbo-preview';
    } else {
      // 폴백: Claude가 안되면 OpenAI, 둘 다 안되면 에러
      if (anthropic) {
        summary = await summarizeWithClaude(transcript);
        actualModel = 'claude-3-5-sonnet-20241022';
      } else if (openai) {
        summary = await summarizeWithOpenAI(transcript);
        actualModel = 'gpt-4-turbo-preview';
      } else {
        throw new Error('사용 가능한 LLM API가 없습니다. API 키를 확인해주세요.');
      }
    }

    console.log(`[Summarization] Completed with model: ${actualModel}`);

    return {
      content: summary,
      modelUsed: actualModel,
    };
  } catch (error) {
    console.error('[Summarization] Error:', error);
    throw error;
  }
}

/**
 * 여러 전사 내용을 하나로 합쳐서 요약 (긴 회의용)
 */
export async function summarizeMultipleTranscripts(
  transcripts: string[],
  model: 'claude' | 'openai' = 'claude'
): Promise<{ content: string; modelUsed: string }> {
  const combinedTranscript = transcripts.join('\n\n---\n\n');
  return summarizeTranscript(combinedTranscript, model);
}
