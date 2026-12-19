import { useState, type FormEvent } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Reveal } from './Reveal';

export function ContactSection() {
  const { lang } = useLanguage();
  const [form, setForm] = useState({ name: '', contact: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
    setForm({ name: '', contact: '', message: '' });
  };

  return (
    <section
      id="contact"
      className="py-20 md:py-24 px-4 sm:px-6 lg:px-10 bg-[#F2EBE1] dark:bg-[#1B1510] border-t border-[#E6D7C3] dark:border-[#3A2D23] transition-colors"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Info */}
          <Reveal className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C735B] dark:text-[#9FC29D] mb-2">
                {lang === 'vi' ? 'Kết nối cùng Gáo Xanh' : 'Get in Touch'}
              </p>
              <h2 className="text-4xl sm:text-5xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0] leading-[1.06] tracking-tight">
                {lang === 'vi' ? 'Liên hệ đặt hàng & hỗ trợ' : 'Contact Us'}
              </h2>
              <p className="mt-3 text-sm text-[#6E5544] dark:text-[#D1BFA9] leading-relaxed">
                {lang === 'vi'
                  ? 'Cần tư vấn quà tặng doanh nghiệp, khắc tên số lượng lớn hoặc hỏi thêm về sản phẩm? Nhắn ngay cho Gáo Xanh nhé.'
                  : 'Questions about custom gifts, bulk engraving orders, or product care? Send us a quick message anytime.'}
              </p>
            </div>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#F9F5F0] dark:bg-[#231B15] border border-[#E6D7C3] dark:border-[#3E3026] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-[#5C735B] dark:text-[#9FC29D]" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#705A4A] dark:text-[#BCA68E]">
                    Email
                  </p>
                  <a
                    href="mailto:gaoxanh.craft@gmail.com"
                    className="text-sm font-semibold text-[#2E1E14] dark:text-[#F9F5F0] hover:text-[#5C735B] dark:hover:text-[#9FC29D] transition-colors"
                  >
                    gaoxanh.craft@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#F9F5F0] dark:bg-[#231B15] border border-[#E6D7C3] dark:border-[#3E3026] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4 text-[#5C735B] dark:text-[#9FC29D]" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#705A4A] dark:text-[#BCA68E]">
                    {lang === 'vi' ? 'Hotline / Zalo' : 'Phone / Zalo'}
                  </p>
                  <a
                    href="tel:+84901234567"
                    className="text-sm font-semibold text-[#2E1E14] dark:text-[#F9F5F0] hover:text-[#5C735B] dark:hover:text-[#9FC29D] transition-colors tabular-nums"
                  >
                    0901 234 567
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#F9F5F0] dark:bg-[#231B15] border border-[#E6D7C3] dark:border-[#3E3026] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-[#5C735B] dark:text-[#9FC29D]" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#705A4A] dark:text-[#BCA68E]">
                    {lang === 'vi' ? 'Địa chỉ xưởng' : 'Workshop'}
                  </p>
                  <p className="text-sm font-medium text-[#2E1E14] dark:text-[#F9F5F0]">
                    {lang === 'vi'
                      ? 'TP. Nha Trang, Tỉnh Khánh Hòa, Việt Nam'
                      : 'Nha Trang City, Khanh Hoa, Vietnam'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#F9F5F0] dark:bg-[#231B15] border border-[#E6D7C3] dark:border-[#3E3026] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-[#5C735B] dark:text-[#9FC29D]" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#705A4A] dark:text-[#BCA68E]">
                    {lang === 'vi' ? 'Giờ hỗ trợ' : 'Hours'}
                  </p>
                  <p className="text-sm font-medium text-[#2E1E14] dark:text-[#F9F5F0]">
                    {lang === 'vi'
                      ? 'Thứ 2 – Chủ nhật · 8:00 – 20:00'
                      : 'Mon – Sun · 8:00 AM – 8:00 PM'}
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Right: Contact Form */}
          <Reveal delayMs={100} className="lg:col-span-7">
            <div className="rounded-2xl bg-[#F9F5F0] dark:bg-[#231B15] border border-[#E6D7C3] dark:border-[#3E3026] p-6 sm:p-8 shadow-sm">
              {sent ? (
                <div className="py-10 text-center space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-[#5C735B] dark:text-[#9FC29D] mx-auto" />
                  <h3 className="text-3xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0]">
                    {lang === 'vi' ? 'Đã gửi lời nhắn!' : 'Message received!'}
                  </h3>
                  <p className="text-sm text-[#6E5544] dark:text-[#D1BFA9] max-w-md mx-auto leading-relaxed">
                    {lang === 'vi'
                      ? 'Cảm ơn bạn đã liên hệ Gáo Xanh. Chúng mình sẽ phản hồi trong thời gian sớm nhất.'
                      : 'Thank you for reaching out to Gáo Xanh. Our team will get back to you shortly.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="mt-3 rounded-xl border border-[#D9C9B4] dark:border-[#4A3A2E] px-5 py-2.5 text-xs font-semibold text-[#4A3222] dark:text-[#EFE4D6] hover:bg-[#E6D7C3]/60 dark:hover:bg-[#33271F] transition-colors cursor-pointer"
                  >
                    {lang === 'vi' ? 'Gửi tin nhắn khác' : 'Send another message'}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h3 className="text-2xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0]">
                    {lang === 'vi' ? 'Gửi tin nhắn trực tiếp' : 'Send a message'}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold text-[#4A3222] dark:text-[#EFE4D6] mb-1.5"
                      >
                        {lang === 'vi' ? 'Họ và tên *' : 'Your name *'}
                      </label>
                      <input
                        id="contact-name"
                        required
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder={lang === 'vi' ? 'Nguyễn Văn A' : 'Jane Doe'}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#18120E] border border-[#D9C9B4] dark:border-[#4A3A2E] text-sm text-[#2E1E14] dark:text-[#F9F5F0] placeholder:text-[#A4907E] dark:placeholder:text-[#8E7A68] focus:border-[#5C735B] dark:focus:border-[#9FC29D] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-info"
                        className="block text-xs font-semibold text-[#4A3222] dark:text-[#EFE4D6] mb-1.5"
                      >
                        {lang === 'vi' ? 'Email hoặc Số điện thoại *' : 'Email or Phone *'}
                      </label>
                      <input
                        id="contact-info"
                        required
                        type="text"
                        value={form.contact}
                        onChange={(e) => setForm({ ...form, contact: e.target.value })}
                        placeholder={lang === 'vi' ? 'ban@email.com / 090...' : 'you@email.com'}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#18120E] border border-[#D9C9B4] dark:border-[#4A3A2E] text-sm text-[#2E1E14] dark:text-[#F9F5F0] placeholder:text-[#A4907E] dark:placeholder:text-[#8E7A68] focus:border-[#5C735B] dark:focus:border-[#9FC29D] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-[#4A3222] dark:text-[#EFE4D6] mb-1.5"
                    >
                      {lang === 'vi' ? 'Nội dung cần tư vấn *' : 'Message *'}
                    </label>
                    <textarea
                      id="contact-message"
                      required
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder={
                        lang === 'vi'
                          ? 'Ví dụ: Mình muốn đặt 20 chén gáo dừa khắc logo công ty...'
                          : 'Tell us about your order, custom engraving, or question...'
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#18120E] border border-[#D9C9B4] dark:border-[#4A3A2E] text-sm text-[#2E1E14] dark:text-[#F9F5F0] placeholder:text-[#A4907E] dark:placeholder:text-[#8E7A68] focus:border-[#5C735B] dark:focus:border-[#9FC29D] focus:outline-none resize-y"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                    <p className="text-[11px] font-medium text-[#5C735B] dark:text-[#9FC29D]">
                      {lang === 'vi'
                        ? '* Free ship khu vực nội thành'
                        : '* Free shipping within inner city'}
                    </p>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#4A3222] dark:bg-[#6E4B33] hover:bg-[#5C735B] dark:hover:bg-[#5C735B] text-[#F9F5F0] text-sm font-semibold px-6 py-3 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Send className="w-4 h-4" />
                      {lang === 'vi' ? 'Gửi liên hệ' : 'Send Message'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
