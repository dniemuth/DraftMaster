'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting optimal players based on team needs and available statistics.
 *
 * - suggestOptimalPlayers - A function that suggests optimal player picks.
 * - SuggestOptimalPlayersInput - The input type for the suggestOptimalPlayers function.
 * - SuggestOptimalPlayersOutput - The return type for the suggestOptimalPlayers function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestOptimalPlayersInputSchema = z.object({
  teamNeeds: z.string().describe('Description of the team needs and the current roster.'),
  availablePlayers: z.string().describe('List of available players with their statistics.'),
  draftPosition: z.number().describe('The current draft position (e.g., 1 for first pick, 2 for second, etc.).'),
  roundNumber: z.number().describe('The current round number in the draft.'),
});
export type SuggestOptimalPlayersInput = z.infer<typeof SuggestOptimalPlayersInputSchema>;

const SuggestOptimalPlayersOutputSchema = z.object({
  suggestedPlayer: z.string().describe('The name of the suggested player to pick.'),
  reasoning: z.string().describe('The reasoning behind the player suggestion, considering team needs and player statistics.'),
});
export type SuggestOptimalPlayersOutput = z.infer<typeof SuggestOptimalPlayersOutputSchema>;

export async function suggestOptimalPlayers(input: SuggestOptimalPlayersInput): Promise<SuggestOptimalPlayersOutput> {
  return suggestOptimalPlayersFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestOptimalPlayersPrompt',
  input: {schema: SuggestOptimalPlayersInputSchema},
  output: {schema: SuggestOptimalPlayersOutputSchema},
  prompt: `You are an expert fantasy football analyst. Based on the current team needs, available players, draft position and round number, suggest the optimal player to pick.

Team Needs: {{{teamNeeds}}}
Available Players: {{{availablePlayers}}}
Draft Position: {{{draftPosition}}}
Round Number: {{{roundNumber}}}

Consider team needs, player statistics, and draft strategy to provide a well-reasoned suggestion. Return your answer in the format specified by the output schema.`, 
});

const suggestOptimalPlayersFlow = ai.defineFlow(
  {
    name: 'suggestOptimalPlayersFlow',
    inputSchema: SuggestOptimalPlayersInputSchema,
    outputSchema: SuggestOptimalPlayersOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
