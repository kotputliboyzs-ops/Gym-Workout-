import { useState } from 'react';
import { Check, Copy, Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-blue-200/80 bg-blue-50/85 px-4 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-100/90 transition-colors whitespace-nowrap cursor-pointer"
      >
        <Download className="h-4 w-4" />
        Install App
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
        >
          <div className="w-full max-w-md rounded-t-3xl bg-white/95 backdrop-blur-xl border border-white p-6 shadow-2xl sm:rounded-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <h2
                    id="install-guide-title"
                    className="font-display text-lg font-bold text-slate-900"
                  >
                    Phone par App Install karein
                  </h2>
                  <p className="text-xs text-slate-500">Android & APK ready</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isIOS ? (
              <div className="mt-4 space-y-2 text-sm text-slate-700 leading-relaxed">
                <p>1. Safari mein neeche <strong>Share</strong> icon par tap karein.</p>
                <p>2. <strong>Add to Home Screen</strong> chunein aur <strong>Add</strong> dabayein.</p>
              </div>
            ) : (
              <div className="mt-4 space-y-4 text-sm text-slate-700">
                <div className="rounded-xl bg-blue-50/80 border border-blue-100 p-3.5 space-y-1.5">
                  <p className="font-semibold text-blue-950">Option 1: Seedha Android App (Free)</p>
                  <p className="text-xs text-blue-900 leading-relaxed">
                    Published link ko mobile Chrome mein kholein → upar <strong>3 dots (⋮)</strong> → <strong>Install app / Add to Home screen</strong>. Yeh bilkul native app ki tarah offline bhi chalega.
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5">
                  <p className="font-semibold text-slate-900">Option 2: Real .APK file download</p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Is app ka published URL copy karein, phir <strong>pwabuilder.com</strong> par paste karke <strong>Package for Store → Android (.apk)</strong> download kar lein.
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-blue-600" />
                        URL Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy App Link
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 min-h-[44px] w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer"
            >
              Samajh Gaya
            </button>
          </div>
        </div>
      )}
    </>
  );
}
