import { useTranslation } from 'react-i18next';
import { invoiceUrl } from '@/shared/config/api';
import { Button, DownloadIcon } from '@/shared/ui';

interface Props {
  orderNumber: string;
  disabled?: boolean;
}

/**
 * Запускает реальное скачивание PDF-счёта. Бэкенд отдаёт файл с
 * Content-Disposition: attachment, поэтому достаточно перейти по ссылке.
 */
export function DownloadInvoiceButton({ orderNumber, disabled }: Props) {
  const { t } = useTranslation();

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = invoiceUrl(orderNumber);
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <Button onClick={handleDownload} disabled={disabled} className="w-full sm:w-auto">
      <DownloadIcon width={18} height={18} />
      {t('invoice.download')}
    </Button>
  );
}
