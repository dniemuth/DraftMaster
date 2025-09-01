
'use client';

import * as React from 'react';
import { useDraft } from '@/hooks/use-draft';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Copy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function DraftIdDisplay() {
  const { draftId } = useDraft();
  const { toast } = useToast();

  const handleCopy = () => {
    if (draftId) {
      navigator.clipboard.writeText(draftId);
      toast({
        title: 'Copied!',
        description: 'Draft ID has been copied to your clipboard.',
      });
    }
  };

  if (!draftId) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Draft ID</CardTitle>
        <CardDescription>
          Use this ID to load and continue your draft later.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2">
          <Input value={draftId} readOnly />
          <Button variant="outline" size="icon" onClick={handleCopy}>
            <Copy className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
