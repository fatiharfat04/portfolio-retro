import { useEffect, useState } from 'react';
import { Award, ExternalLink, Maximize2, X } from 'lucide-react';
import type { CertificateItem } from '../types/portfolio';

interface CertificateGalleryProps {
  certificates: CertificateItem[];
  ownerName: string;
}

function CertificatePreviewPlate({
  cert,
  ownerName,
  large = false,
}: {
  cert: CertificateItem;
  ownerName: string;
  large?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [cert.imageUrl]);

  if (cert.imageUrl && !imgFailed) {
    return (
      <img
        src={cert.imageUrl}
        alt={`${cert.title} certificate`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-contain bg-[#101B19]"
      />
    );
  }

  return (
    <div
      className={`w-full h-full bg-[#101B19] flex flex-col justify-between border border-[#D6B77B]/25 ${
        large ? 'p-8 sm:p-10' : 'p-4'
      }`}
    >
      <div className="flex items-center justify-between font-mono text-[10px] text-[#89948C] border-b border-[#89948C]/20 pb-2">
        <span>CREDENTIAL RECORD</span>
        <span className="text-[#D6B77B]">{cert.code}</span>
      </div>

      <div className="my-auto py-3 space-y-2">
        <div className="flex items-center gap-2 text-[#A4D65E]">
          <Award className={large ? 'w-6 h-6' : 'w-4 h-4'} aria-hidden="true" />
          <span className="font-mono text-[11px]">{cert.issuer}</span>
        </div>
        <p
          className={`font-display font-bold text-[#F0EBDD] leading-snug ${
            large ? 'text-2xl sm:text-3xl' : 'text-sm'
          }`}
        >
          {cert.title}
        </p>
        {large && (
          <p className="text-sm text-[#D7E6C4]/85 pt-2 max-w-xl leading-relaxed">
            {cert.summary}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between font-mono text-[10px] text-[#89948C] border-t border-[#89948C]/20 pt-2">
        <span>ISSUED TO: {ownerName}</span>
        <span className="tabular-nums">{cert.issueDate}</span>
      </div>
    </div>
  );
}

export function CertificateGallery({ certificates, ownerName }: CertificateGalleryProps) {
  const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(null);

  useEffect(() => {
    if (!selectedCert) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedCert(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCert]);

  return (
    <section id="certificates" className="py-20 sm:py-24 border-b border-[#89948C]/20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="font-mono text-xs text-[#D6B77B] mb-2">05. Achievement Database</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F0EBDD]">
              Certificates & Credentials
            </h2>
          </div>
          <p className="font-mono text-xs text-[#89948C] tabular-nums">
            {certificates.length} verified records
          </p>
        </div>

        {certificates.length === 0 ? (
          <div className="border border-[#89948C]/25 bg-[#192723] p-8 text-center font-mono text-xs text-[#89948C]">
            No certificates archived yet. Add credentials in /admin.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {certificates.map((cert) => (
              <article
                key={cert.id}
                className="border border-[#89948C]/30 bg-[#192723] flex flex-col justify-between hover:border-[#D6B77B]/70 transition-colors"
              >
                <div className="p-4 border-b border-[#89948C]/20">
                  <button
                    type="button"
                    onClick={() => setSelectedCert(cert)}
                    className="group relative block w-full aspect-[16/9] overflow-hidden text-left"
                    aria-label={`Preview certificate: ${cert.title}`}
                  >
                    <CertificatePreviewPlate cert={cert} ownerName={ownerName} />
                    <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 bg-[#101B19]/90 border border-[#89948C]/40 px-2.5 py-1 font-mono text-[10px] text-[#F0EBDD] opacity-90 group-hover:text-[#A4D65E] group-hover:border-[#A4D65E] transition-colors">
                      <Maximize2 className="w-3 h-3" aria-hidden="true" />
                      <span>Expand</span>
                    </span>
                  </button>
                </div>

                <div className="p-5 flex flex-col justify-between gap-4 flex-1">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 font-mono text-xs text-[#89948C]">
                      <span>{cert.issuer}</span>
                      <span className="tabular-nums text-[#D6B77B]">{cert.issueDate}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#F0EBDD]">
                      {cert.title}
                    </h3>
                    <p className="text-sm text-[#F0EBDD]/75 leading-relaxed">{cert.summary}</p>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#89948C]/15">
                    <button
                      type="button"
                      onClick={() => setSelectedCert(cert)}
                      className="font-mono text-xs text-[#A4D65E] hover:underline underline-offset-4"
                    >
                      Open Preview
                    </button>
                    {cert.credentialUrl && (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono text-xs text-[#D6B77B] hover:text-[#F0EBDD] transition-colors"
                      >
                        <span>Verify Credential</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Certificate Lightbox Modal */}
      {selectedCert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Certificate preview: ${selectedCert.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#101B19]/90 backdrop-blur-sm p-4 sm:p-8"
          onClick={() => setSelectedCert(null)}
        >
          <div
            className="w-full max-w-3xl border border-[#89948C]/40 bg-[#192723]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#89948C]/25 bg-[#101B19] px-5 py-3">
              <span className="font-mono text-xs text-[#D6B77B]">
                {selectedCert.code} · {selectedCert.issuer}
              </span>
              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                aria-label="Close certificate preview"
                className="inline-flex items-center justify-center w-9 h-9 border border-[#89948C]/30 text-[#F0EBDD] hover:border-[#A4D65E] hover:text-[#A4D65E]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 sm:p-6">
              <div className="aspect-[16/10] w-full overflow-hidden">
                <CertificatePreviewPlate cert={selectedCert} ownerName={ownerName} large />
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="font-mono text-xs text-[#89948C]">
                  Issued {selectedCert.issueDate}
                </p>
                {selectedCert.credentialUrl && (
                  <a
                    href={selectedCert.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#A4D65E] px-4 py-2 font-mono text-xs font-semibold text-[#101B19] hover:bg-[#D7E6C4]"
                  >
                    <span>Open Issuing Authority</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
