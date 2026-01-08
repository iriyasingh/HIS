import DashboardLayout from '@/components/dashboard/layout';
import { ReportUploader } from '@/components/dashboard/labs/report-uploader';

export default function LabsDashboardPage() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Lab & Radiology</h1>
          <p className="text-muted-foreground">
            Upload diagnostic reports for patients.
          </p>
        </div>
        <ReportUploader />
      </div>
    </DashboardLayout>
  );
}
