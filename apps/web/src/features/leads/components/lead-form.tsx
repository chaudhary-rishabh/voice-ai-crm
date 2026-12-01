'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { FieldError, Input, Label, Textarea } from '@/components/ui/input';
import { errorMessage } from '@/lib/axios';
import { useCreateLead } from '../hooks';
import { createLeadSchema, type CreateLeadInput } from '../schemas';

export function NewLeadDialog() {
  const [open, setOpen] = useState(false);
  const create = useCreateLead();
  const form = useForm<CreateLeadInput>({
    resolver: zodResolver(createLeadSchema),
    defaultValues: { name: '', phone: '', email: '', interest: '', notes: '' },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    await create.mutateAsync(values);
    toast.success(`Lead added: ${values.name}`);
    form.reset();
    setOpen(false);
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus />
          Add lead
        </Button>
      </DialogTrigger>
      <DialogContent title="Add a lead" description="For walk-ins and referrals. Leads from calls are added by the agent.">
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="lead-name">Name</Label>
            <Input id="lead-name" aria-invalid={!!errors.name} {...form.register('name')} />
            <FieldError message={errors.name?.message} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="lead-phone">Phone</Label>
              <Input id="lead-phone" type="tel" {...form.register('phone')} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lead-email">Email</Label>
              <Input id="lead-email" type="email" aria-invalid={!!errors.email} {...form.register('email')} />
              <FieldError message={errors.email?.message} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lead-interest">Looking for</Label>
            <Input id="lead-interest" placeholder="1 bed, move in February" {...form.register('interest')} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lead-notes">Notes</Label>
            <Textarea id="lead-notes" {...form.register('notes')} />
          </div>
          {create.isError ? <p className="text-sm text-danger">{errorMessage(create.error)}</p> : null}
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? 'Adding…' : 'Add lead'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
