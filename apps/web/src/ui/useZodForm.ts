import { zodResolver } from '@hookform/resolvers/zod';
import { type DefaultValues, type FieldValues, type Resolver, useForm } from 'react-hook-form';
import { z } from 'zod';

/** react-hook-form with a zod schema: typed input while editing, parsed output on submit. */
export function useZodForm<S extends z.ZodType<FieldValues, FieldValues>>(
  schema: S,
  defaultValues: DefaultValues<z.input<S>>,
) {
  // The resolver's generics can't follow a generic schema; the cast only restates what zodResolver returns.
  const resolver = zodResolver(schema) as unknown as Resolver<z.input<S>, unknown, z.output<S>>;
  return useForm<z.input<S>, unknown, z.output<S>>({ resolver, defaultValues });
}

/** Common field rules, with the words users read. */
export const text = {
  required: (message: string) => z.string().trim().min(1, message),
  optional: () => z.string().trim(),
};

export const whole = (min: number, max: number, message: string) =>
  z.coerce.number({ error: message }).int(message).min(min, message).max(max, message);
