
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useDraft } from '@/hooks/use-draft';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Trash2, UserPlus, Loader2 } from 'lucide-react';
import { Draft } from '@/components/ui/icons';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Separator } from '../ui/separator';

const teamFormSchema = z.object({
  name: z.string().min(2, { message: 'Team name must be at least 2 characters.' }),
  owner: z.string().min(2, { message: 'Owner name must be at least 2 characters.' }),
});

export function PreDraftSetup() {
  const { teams, addTeam, removeTeam, setUserTeamId, startDraft, userTeamId } = useDraft();
  const { toast } = useToast();
  const [draftIdToLoad, setDraftIdToLoad] = React.useState('');
  const [isStarting, setIsStarting] = React.useState(false);

  const form = useForm<z.infer<typeof teamFormSchema>>({
    resolver: zodResolver(teamFormSchema),
    defaultValues: {
      name: '',
      owner: '',
    },
  });

  function handleAddTeam(values: z.infer<typeof teamFormSchema>) {
    addTeam({ ...values, id: Date.now(), roster: [] });
    form.reset();
  }

  async function handleStartDraft() {
    setIsStarting(true);
    if (!draftIdToLoad && teams.length < 2) {
      toast({
        title: 'Not enough teams',
        description: 'You need at least 2 teams to start a new draft.',
        variant: 'destructive',
      });
      setIsStarting(false);
      return;
    }
    if (!draftIdToLoad && !userTeamId) {
        toast({
            title: 'No team selected',
            description: 'Please select your team before starting the draft.',
            variant: 'destructive',
        });
        setIsStarting(false);
        return;
    }
    await startDraft(draftIdToLoad || undefined);
    setIsStarting(false);
  }

  return (
    <div className="container mx-auto p-4 flex justify-center items-center min-h-screen">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Draft Setup</CardTitle>
          <CardDescription>Configure your league or load an existing draft.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
            <div className="space-y-2">
                <Label htmlFor="draftId">Load Existing Draft</Label>
                <div className="flex gap-2">
                    <Input 
                        id="draftId" 
                        placeholder="Enter Draft ID..." 
                        value={draftIdToLoad}
                        onChange={(e) => setDraftIdToLoad(e.target.value)}
                        disabled={isStarting}
                    />
                    <Button onClick={handleStartDraft} disabled={!draftIdToLoad || isStarting}>
                        {isStarting && draftIdToLoad ? <Loader2 className="animate-spin" /> : 'Load'}
                    </Button>
                </div>
            </div>

            <div className="flex items-center gap-4">
                <Separator className="flex-1" />
                <span className="text-xs text-muted-foreground">OR</span>
                <Separator className="flex-1" />
            </div>

            <div className="space-y-4">
                <h3 className="text-lg font-medium">Create New Draft</h3>
                <h4 className="font-medium">Teams</h4>
                <div className="space-y-2">
                    {teams.map(team => (
                        <div key={team.id} className="flex items-center justify-between p-2 border rounded-md">
                             <div className="flex items-center gap-3">
                                <Avatar>
                                    <AvatarFallback>{team.owner.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-semibold">{team.name}</p>
                                    <p className="text-sm text-muted-foreground">{team.owner}</p>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => removeTeam(team.id)}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                        </div>
                    ))}
                    {teams.length === 0 && (
                        <p className="text-sm text-muted-foreground text-center italic py-4">No teams added yet.</p>
                    )}
                </div>
            </div>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(handleAddTeam)} className="space-y-4 border p-4 rounded-lg">
                    <h3 className="text-lg font-medium flex items-center gap-2">
                        <UserPlus /> Add New Team
                    </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Team Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Gridiron Guardians" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="owner"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Owner Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Alex" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  </div>
                  <Button type="submit" className="w-full sm:w-auto">Add Team</Button>
                </form>
            </Form>

            {teams.length > 0 && (
                <div className="space-y-4">
                    <h3 className="text-lg font-medium">Select Your Team</h3>
                    <RadioGroup onValueChange={(value) => setUserTeamId(Number(value))} value={userTeamId?.toString()}>
                        {teams.map(team => (
                            <div key={team.id} className="flex items-center space-x-2">
                                <RadioGroupItem value={team.id.toString()} id={`team-${team.id}`} />
                                <Label htmlFor={`team-${team.id}`}>{team.name} ({team.owner})</Label>
                            </div>
                        ))}
                    </RadioGroup>
                </div>
            )}
        </CardContent>
        <CardFooter>
          <Button onClick={handleStartDraft} className="w-full" size="lg" disabled={!!draftIdToLoad || isStarting}>
            {isStarting && !draftIdToLoad ? <Loader2 className="animate-spin" /> : <Draft className="mr-2" />}
            Start New Draft
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
