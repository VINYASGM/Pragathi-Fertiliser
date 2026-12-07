import { useEffect, useState } from 'preact/hooks';
import type { Locale } from '../../contracts';
import { buildWhatsappUrl } from '../../data/storeProfile';
import { withBase } from '../../core/basePath';

interface Props {
  locale: Locale;
}

const DRAFT_KEY = 'pg_enquiry_draft_v1';

export default function EnquiryFormIsland({ locale }: Props) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [village, setVillage] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setName(parsed.name || '');
        setPhone(parsed.phone || '');
        setVillage(parsed.village || '');
        setMessage(parsed.message || '');
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ name, phone, village, message }));
    } catch {
      // ignore
    }
  }, [name, phone, village, message]);

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    if (!name.trim() || !/^\d{10}$/.test(phone.trim())) return;
    try {
      await fetch(withBase('/api/enquiry'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          village: village.trim() || undefined,
          message: message.trim() || 'Store callback requested',
        }),
      });
    } catch {
      // fallback cleanly when offline; WhatsApp link stays available
    }
    setSubmitted(true);
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
  };

  const waFallback = buildWhatsappUrl(
    `Namaskara Pragathi Fertiliser, Name: ${name || 'Farmer'}, Village: ${village || '-'}, Mobile: ${phone || '-'}, Query: ${message || 'Callback requested'}`
  );

  return (
    <div class="bg-[#FFFFFF] border border-[#D8D2C5] rounded-xl p-5 space-y-4">
      <h2 class="text-lg font-semibold text-[#1C231F]">
        {locale === 'kn' ? 'ಕರೆ ಮರಳಿ ಪಡೆಯಲು ವಿವರ ನಮೂದಿಸಿ' : 'Request a Quick Store Callback'}
      </h2>

      {submitted ? (
        <div class="p-4 rounded-lg bg-[#DCFCE7] border border-[#15803D] text-[#14532D] space-y-2">
          <div class="font-semibold">
            {locale === 'kn'
              ? 'ನಿಮ್ಮ ವಿವರ ಉಳಿಸಲಾಗಿದೆ! ತಕ್ಷಣದ ಉತ್ತರಕ್ಕಾಗಿ ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿಯೂ ಕಳುಹಿಸಬಹುದು.'
              : 'Callback details prepared! For instant confirmation, send directly via WhatsApp below.'}
          </div>
          <a href={waFallback} target="_blank" rel="noopener noreferrer" class="btn-fluid bg-[#126E3C] text-white text-sm w-full">
            {locale === 'kn' ? 'ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಕಳುಹಿಸಿ' : 'Send Now on WhatsApp'}
          </a>
        </div>
      ) : (
        <form onSubmit={handleSubmit} class="space-y-4">
          <div>
            <label for="enq-name" class="block text-[15px] font-semibold text-[#1C231F] mb-1.5">
              {locale === 'kn' ? 'ರೈತರ ಹೆಸರು (Name)' : 'Farmer Name'}
            </label>
            <input
              id="enq-name"
              type="text"
              required
              value={name}
              onInput={(e) => setName((e.target as HTMLInputElement).value)}
              class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366] bg-white text-base"
              placeholder={locale === 'kn' ? 'ಉದಾ: ಮಂಜುನಾಥ್' : 'e.g., Manjunath'}
            />
          </div>

          <div>
            <label for="enq-phone" class="block text-[15px] font-semibold text-[#1C231F] mb-1.5">
              {locale === 'kn' ? '10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ' : '10-Digit Mobile Number'}
            </label>
            <input
              id="enq-phone"
              type="tel"
              inputmode="numeric"
              pattern="[0-9]{10}"
              required
              value={phone}
              onInput={(e) => setPhone((e.target as HTMLInputElement).value)}
              class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366] bg-white text-base tabular-nums"
              placeholder="9845000000"
            />
          </div>

          <div>
            <label for="enq-village" class="block text-[15px] font-semibold text-[#1C231F] mb-1.5">
              {locale === 'kn' ? 'ಗ್ರಾಮ / ಹೋಬಳಿ (ಐಚ್ಛಿಕ - Village)' : 'Village / Hobli (Optional)'}
            </label>
            <input
              id="enq-village"
              type="text"
              value={village}
              onInput={(e) => setVillage((e.target as HTMLInputElement).value)}
              class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366] bg-white text-base"
              placeholder={locale === 'kn' ? 'ಉದಾ: ಬುಕ್ಕಾಂಬುದಿ, ಶಿವನಿ, ಬೇಗೂರು' : 'e.g., Bukkambudi, Shivani, Beguru'}
            />
          </div>

          <div>
            <label for="enq-msg" class="block text-[15px] font-semibold text-[#1C231F] mb-1.5">
              {locale === 'kn' ? 'ಬೆಳೆ / ಉತ್ಪನ್ನದ ಪ್ರಶ್ನೆ (ಐಚ್ಛಿಕ)' : 'Crop / Product Question (Optional)'}
            </label>
            <textarea
              id="enq-msg"
              rows={3}
              value={message}
              onInput={(e) => setMessage((e.target as HTMLTextAreaElement).value)}
              class="w-full p-3 rounded-lg border-[1.5px] border-[#7A7366] bg-white text-base"
              placeholder={locale === 'kn' ? 'ಉದಾ: 50 ಕೆ.ಜಿ 20:20:0:13 ಮತ್ತು ಈರುಳ್ಳಿ ಗಂಧಕ ದಾಸ್ತಾನು ಇದೆಯೇ?' : 'e.g., Need 4 bags 20:20:0:13 and Onion Sulphur advice'}
            />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button type="submit" class="btn-fluid bg-[#1F5137] text-white text-sm">
              {locale === 'kn' ? 'ವಿಚಾರಣೆ ಕಳುಹಿಸಿ' : 'Submit Enquiry'}
            </button>
            <a href={waFallback} target="_blank" rel="noopener noreferrer" class="btn-fluid bg-[#126E3C] text-white text-sm">
              {locale === 'kn' ? 'ನೇರವಾಗಿ ವಾಟ್ಸಾಪ್ ಮಾಡಿ' : 'Send via WhatsApp'}
            </a>
          </div>
        </form>
      )}
    </div>
  );
}
