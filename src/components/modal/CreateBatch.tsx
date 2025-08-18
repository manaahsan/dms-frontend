// src/components/modal/CreateBatch.tsx
'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog'
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from '@/components/ui/form'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { createBatch } from '@/apis/batch'

const departments = [
  { id: 1, name: 'Human Resources', shortCode: 'HR' },
  { id: 2, name: 'Legal', shortCode: 'LEGAL' },
  { id: 3, name: 'Finance', shortCode: 'FIN' },
  { id: 4, name: 'Engineering', shortCode: 'ENG' },
]

const schema = z.object({
  department: z.string().min(1, 'Select a department'),
  name: z.string().min(1, 'Name is required'),
  path: z.string().min(1, 'Path is required'),
})

type FormValues = z.infer<typeof schema>

export default function CreateBatchForm({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean
  onOpenChange: (next: boolean) => void
  onCreated?: () => void
}) {
  const [apiError, setApiError] = useState<string | null>(null)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { department: '', name: '', path: '' },
  })

  // Autogenerate name + path
  useEffect(() => {
    const short = form.getValues('department')
    if (short) {
      const sharepointBasePath = '/sites/CompanyDocuments'
      form.setValue('name', `${short} Root`, { shouldValidate: true })
      form.setValue('path', `${sharepointBasePath}/${short}`, { shouldValidate: true })
    } else {
      form.setValue('name', '')
      form.setValue('path', '')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.watch('department')])

  const onSubmit = async (values: FormValues) => {
    try {
      setApiError(null)
      await createBatch({
        name: values.name,
        departmentShortCode: values.department,
        path: values.path,
      })
      onOpenChange(false)
      onCreated?.()
    } catch (e: any) {
      const msg =
        e?.response?.data?.message ||
        e?.response?.data?.error ||
        e?.message ||
        'Failed to create batch'
      setApiError(msg)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Department</DialogTitle>
          <DialogDescription>
            Define a department root folder and path.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="department"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Department</FormLabel>
                  <FormControl>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select Department" />
                      </SelectTrigger>
                      <SelectContent>
                        {departments.map((d) => (
                          <SelectItem key={d.id} value={d.shortCode}>
                            {d.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="path"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Path</FormLabel>
                  <FormControl>
                    <Input {...field} readOnly className="bg-gray-100" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {apiError && <p className="text-sm text-red-600">{apiError}</p>}

            <Button
              type="submit"
              className="w-full py-2 rounded-lg bg-[#172067] hover:bg-[#172067] transition-colors font-semibold text-white"
            >
              Create Batch
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
