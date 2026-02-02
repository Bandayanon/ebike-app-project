'use server';
/**
 * @fileOverview An AI flow for generating announcements.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const AnnouncementIdeaSchema = z.object({
  topic: z.string().describe('The core topic of the announcement.'),
});
export type AnnouncementIdea = z.infer<typeof AnnouncementIdeaSchema>;

export const AnnouncementDraftSchema = z.object({
  title: z.string().describe('A concise and engaging title for the announcement.'),
  description: z.string().describe('The full body content of the announcement, written in a friendly and clear tone.'),
});
export type AnnouncementDraft = z.infer<typeof AnnouncementDraftSchema>;

const announcementPrompt = ai.definePrompt({
    name: 'announcementPrompt',
    input: { schema: AnnouncementIdeaSchema },
    output: { schema: AnnouncementDraftSchema },
    prompt: `You are an expert public relations manager for an e-bike sharing service.
    
    A user has provided the following topic for a public announcement: {{{topic}}}

    Generate a clear, friendly, and professional announcement based on this topic. Create an engaging title and a descriptive body.`,
});

const generateAnnouncementFlow = ai.defineFlow(
  {
    name: 'generateAnnouncementFlow',
    inputSchema: AnnouncementIdeaSchema,
    outputSchema: AnnouncementDraftSchema,
  },
  async (input) => {
    const { output } = await announcementPrompt(input);
    return output!;
  }
);

export async function generateAnnouncement(input: AnnouncementIdea): Promise<AnnouncementDraft> {
  return generateAnnouncementFlow(input);
}
