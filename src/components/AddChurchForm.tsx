import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, X, Church, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';

const formSchema = z.object({
  name: z.string().min(2, 'Church name must be at least 2 characters'),
  venue: z.string().optional(),
  address: z.string().min(5, 'Please enter a valid address'),
  denomination: z.string().optional(),
  serviceTimes: z.array(
    z.object({
      day: z.string(),
      start: z.string(),
      end: z.string(),
    })
  ).min(1, 'At least one service time is required'),
  ministryTypes: z.string(),
  languages: z.string(),
  leadPastor: z.string().optional(),
  contactEmail: z.string().email('Please enter a valid email'),
  contactPhone: z.string().optional(),
  websiteUrl: z.string().url().optional().or(z.literal('')),
  facebook: z.string().optional(),
  instagram: z.string().optional(),
  youtube: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

const denominations = [
  'Non-denominational',
  'Baptist',
  'Catholic',
  'Anglican',
  'Presbyterian',
  'Methodist',
  'Pentecostal',
  'Lutheran',
  'Orthodox',
  'Anabaptist',
  'Other',
];

const daysOfWeek = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export default function AddChurchForm() {
  const [isOpen, setIsOpen] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      serviceTimes: [{ day: 'Sunday', start: '10:00', end: '12:00' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'serviceTimes',
  });

  const onSubmit = async (data: FormData) => {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    console.log('Form submitted:', data);
    
    toast({
      title: 'Church Submitted!',
      description: 'Your submission is pending admin review. We\'ll notify you once approved.',
    });
    
    reset();
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2" variant="default">
          <Church className="h-4 w-4" />
          Add / Claim a Church
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Add or Claim a Church</DialogTitle>
          <DialogDescription>
            Submit your church details for review. All submissions are verified before being published.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mt-4">
          {/* Basic Info */}
          <div className="space-y-4">
            <h3 className="font-medium text-foreground">Basic Information</h3>
            
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Church Name *</Label>
                <Input
                  id="name"
                  {...register('name')}
                  placeholder="e.g., Grace Community Church"
                />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="venue">Hosted Venue (if applicable)</Label>
                <Input
                  id="venue"
                  {...register('venue')}
                  placeholder="e.g., Heritage Hall"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address *</Label>
              <Input
                id="address"
                {...register('address')}
                placeholder="Full street address"
              />
              {errors.address && (
                <p className="text-sm text-destructive">{errors.address.message}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="denomination">Denomination</Label>
                <Select onValueChange={(value) => register('denomination').onChange({ target: { value } })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select denomination" />
                  </SelectTrigger>
                  <SelectContent>
                    {denominations.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="leadPastor">Lead Pastor</Label>
                <Input
                  id="leadPastor"
                  {...register('leadPastor')}
                  placeholder="Pastor name"
                />
              </div>
            </div>
          </div>

          {/* Service Times */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-foreground">Service Times</h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => append({ day: 'Sunday', start: '10:00', end: '12:00' })}
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Time
              </Button>
            </div>

            {fields.map((field, index) => (
              <div key={field.id} className="flex items-end gap-2">
                <div className="flex-1 space-y-2">
                  <Label>Day</Label>
                  <Select
                    defaultValue={field.day}
                    onValueChange={(value) => register(`serviceTimes.${index}.day`).onChange({ target: { value } })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {daysOfWeek.map((day) => (
                        <SelectItem key={day} value={day}>
                          {day}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-24 space-y-2">
                  <Label>Start</Label>
                  <Input
                    type="time"
                    {...register(`serviceTimes.${index}.start`)}
                  />
                </div>
                <div className="w-24 space-y-2">
                  <Label>End</Label>
                  <Input
                    type="time"
                    {...register(`serviceTimes.${index}.end`)}
                  />
                </div>
                {fields.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(index)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>

          {/* Ministry & Languages */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="ministryTypes">Ministry Types</Label>
              <Input
                id="ministryTypes"
                {...register('ministryTypes')}
                placeholder="e.g., Youth, Worship, Outreach"
              />
              <p className="text-xs text-muted-foreground">Separate with commas</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="languages">Languages</Label>
              <Input
                id="languages"
                {...register('languages')}
                placeholder="e.g., English, French"
              />
              <p className="text-xs text-muted-foreground">Separate with commas</p>
            </div>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="font-medium text-foreground">Contact Information</h3>
            
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="contactEmail">Contact Email *</Label>
                <Input
                  id="contactEmail"
                  type="email"
                  {...register('contactEmail')}
                  placeholder="church@example.com"
                />
                {errors.contactEmail && (
                  <p className="text-sm text-destructive">{errors.contactEmail.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="contactPhone">Phone Number</Label>
                <Input
                  id="contactPhone"
                  {...register('contactPhone')}
                  placeholder="(416) 555-0123"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="websiteUrl">Website URL</Label>
              <Input
                id="websiteUrl"
                {...register('websiteUrl')}
                placeholder="https://yourchurch.com"
              />
            </div>
          </div>

          {/* Social Media */}
          <div className="space-y-4">
            <h3 className="font-medium text-foreground">Social Media (Optional)</h3>
            
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="facebook">Facebook</Label>
                <Input
                  id="facebook"
                  {...register('facebook')}
                  placeholder="facebook.com/..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="instagram">Instagram</Label>
                <Input
                  id="instagram"
                  {...register('instagram')}
                  placeholder="@handle"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="youtube">YouTube</Label>
                <Input
                  id="youtube"
                  {...register('youtube')}
                  placeholder="youtube.com/..."
                />
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="gap-2">
              {isSubmitting ? (
                'Submitting...'
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Submit for Review
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
