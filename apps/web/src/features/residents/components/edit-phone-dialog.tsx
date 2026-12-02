'use client';

import { Pencil } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { FieldError, Input, Label } from '@/components/ui/input';
import { errorMessage } from '@/lib/axios';
import { useUpdateResidentPhone } from '../hooks';
import type { Resident } from '../types';

export function EditPhoneDialog({ resident }: { resident: Resident }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(resident.phoneE164);
  const update = useUpdateResidentPhone();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    update.mutate({ id: resident.id, phone: value }, { onSuccess: () => setOpen(false) });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) {
          setValue(resident.phoneE164);
          update.reset();
        }
      }}
    >
      <DialogTrigger asChild>
        <button type="button" className="rounded-sm p-1 text-muted hover:bg-sunken hover:text-ink" aria-label={`Edit phone for ${resident.firstName} ${resident.lastName}`}>
          <Pencil className="size-3.5" />
        </button>
      </DialogTrigger>
      <DialogContent
        title="Edit phone number"
        description={`Calls from this number are recognised as ${resident.firstName}, and the agent dials it when calling ${resident.firstName}.`}
      >
        <form onSubmit={submit} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor={`phone-${resident.id}`}>Phone, international format</Label>
            <Input
              id={`phone-${resident.id}`}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="+15125550143"
              inputMode="tel"
              autoComplete="tel"
              aria-invalid={update.isError}
              autoFocus
            />
            <FieldError message={update.isError ? errorMessage(update.error) : undefined} />
          </div>
          <div className="flex justify-end gap-2">
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={update.isPending || !value.trim()}>
              {update.isPending ? 'Saving…' : 'Save number'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
