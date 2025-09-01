'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { suggestOptimalPlayers } from '@/ai/flows/suggest-optimal-players';
import { useDraft } from '@/hooks/use-draft';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Lightbulb, Loader2, Sparkles } from 'lucide-react';
import type { SuggestOptimalPlayersOutput } from '@/ai/flows/suggest-optimal-players';

const formSchema = z.object({
  teamNeeds: z.string().min(10, {
    message: 'Please describe your team needs in at least 10 characters.',
  }),
});

export function AISuggester() {
  const { availablePlayers, draftHistory } = useDraft();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [suggestion, setSuggestion] = React.useState<SuggestOptimalPlayersOutput | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      teamNeeds: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setSuggestion(null);
    try {
      const availablePlayersString = availablePlayers
        .slice(0, 50)
        .map(p => `${p.rank}. ${p.name} (${p.position})`)
        .join('\n');
      
      const result = await suggestOptimalPlayers({
        teamNeeds: values.teamNeeds,
        availablePlayers: availablePlayersString,
        draftPosition: draftHistory.length + 1,
        roundNumber: 1, // This can be enhanced to calculate the current round
      });

      setSuggestion(result);
    } catch (error) {
      console.error(error);
      toast({
        title: 'AI Suggestion Failed',
        description: 'Could not get a suggestion at this time. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }

  React.useEffect(() => {
    if (isOpen) {
        form.reset();
        setSuggestion(null);
        setIsLoading(false);
    }
  }, [isOpen, form]);


  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <Lightbulb className="text-accent" />
            AI Draft Assistant
        </CardTitle>
        <CardDescription>Get an AI-powered player suggestion.</CardDescription>
      </CardHeader>
      <CardContent>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="w-full" variant="outline">
              <Sparkles className="mr-2 h-4 w-4" />
              Get AI Suggestion
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>AI Player Suggestion</DialogTitle>
              <DialogDescription>
                Describe your team's needs, and our AI will suggest the best available player.
              </DialogDescription>
            </DialogHeader>
            {!suggestion && !isLoading && (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="teamNeeds"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Team Needs</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="e.g., 'I need a solid RB1 and a WR with high upside. My current QBs are average.'"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <DialogFooter>
                    <Button type="submit">Get Suggestion</Button>
                  </DialogFooter>
                </form>
              </Form>
            )}
            {isLoading && (
                <div className="flex items-center justify-center p-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            )}
            {suggestion && (
                <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">Based on your needs, the AI suggests:</p>
                    <div className="p-4 bg-muted rounded-lg">
                        <h4 className="font-bold text-lg text-primary">{suggestion.suggestedPlayer}</h4>
                        <p className="text-sm mt-2">{suggestion.reasoning}</p>
                    </div>
                     <DialogFooter>
                        <DialogClose asChild>
                            <Button type="button" variant="secondary">Close</Button>
                        </DialogClose>
                    </DialogFooter>
                </div>
            )}
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
