import { useState, type FormEvent } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useLanguage, type Language } from '../context/LanguageContext';
import { Reveal } from './Reveal';

const CONTACT_COPY: Record<
  Language,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    emailLabel: string;
    phoneLabel: string;
    addressLabel: string;
    addressText: string;
    hoursLabel: string;
    hoursText: string;
    sentTitle: string;
    sentBody: string;
    sendAnother: string;
    formTitle: string;
    nameLabel: string;
    namePlaceholder: string;
    contactLabel: string;
    contactPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    freeShipNote: string;
    submitBtn: string;
  }
> = {
  vi: {
    eyebrow: 'Kết nối cùng Gáo Xanh',
    title: 'Liên hệ với chúng tôi',
    subtitle:
      'Cần tư vấn quà tặng doanh nghiệp, khắc tên số lượng lớn hoặc hỏi thêm về sản phẩm? Nhắn ngay cho Gáo Xanh nhé.',
    emailLabel: 'Email',
    phoneLabel: 'Hotline / Zalo',
    addressLabel: 'Địa chỉ xưởng',
    addressText: 'TP. Nha Trang, Tỉnh Khánh Hòa, Việt Nam',
    hoursLabel: 'Giờ hỗ trợ',
    hoursText: '8:00 – 21:00 (Thứ 2 – Chủ nhật)',
    sentTitle: 'Đã gửi tin nhắn!',
    sentBody: 'Cảm ơn bạn đã liên hệ. Đội ngũ Gáo Xanh sẽ phản hồi sớm nhất trong vòng 24 giờ.',
    sendAnother: 'Gửi tin nhắn khác',
    formTitle: 'Gửi lời nhắn nhanh',
    nameLabel: 'Họ và tên',
    namePlaceholder: 'Nguyễn Minh Anh',
    contactLabel: 'Email / SĐT',
    contactPlaceholder: 'ban@email.com / 0905...',
    messageLabel: 'Nội dung cần tư vấn',
    messagePlaceholder:
      'Mình muốn hỏi về mẫu chén khắc tên hoặc thiết kế logo theo yêu cầu (100.000₫ – 120.000₫)...',
    freeShipNote: '* Free ship khu vực nội thành',
    submitBtn: 'Gửi liên hệ',
  },
  en: {
    eyebrow: 'Get in Touch',
    title: 'Contact Gáo Xanh',
    subtitle:
      'Questions about custom gifts, bulk engraving orders, or product care? Send us a quick message anytime.',
    emailLabel: 'Email',
    phoneLabel: 'Phone / Zalo',
    addressLabel: 'Workshop',
    addressText: 'Nha Trang City, Khanh Hoa, Vietnam',
    hoursLabel: 'Support Hours',
    hoursText: '8:00 – 21:00 (Mon – Sun)',
    sentTitle: 'Message Sent!',
    sentBody: 'Thank you for reaching out. Our team will get back to you within 24 hours.',
    sendAnother: 'Send another message',
    formTitle: 'Send a quick message',
    nameLabel: 'Full name',
    namePlaceholder: 'Maya Lin',
    contactLabel: 'Email / Phone',
    contactPlaceholder: 'you@email.com',
    messageLabel: 'How can we help?',
    messagePlaceholder: 'Ask about custom bowls (100.000₫ – 120.000₫) or bulk engraving...',
    freeShipNote: '* Free shipping within inner city',
    submitBtn: 'Send message',
  },
  ru: {
    eyebrow: 'Связаться с нами',
    title: 'Контакты Gáo Xanh',
    subtitle:
      'Есть вопросы по подаркам, оптовому заказу или индивидуальной гравировке? Напишите нам в любое время.',
    emailLabel: 'Email',
    phoneLabel: 'Телефон / Zalo',
    addressLabel: 'Мастерская',
    addressText: 'Нячанг, провинция Кханьхоа, Вьетнам',
    hoursLabel: 'Время работы',
    hoursText: '8:00 – 21:00 (Пн – Вс)',
    sentTitle: 'Сообщение отправлено!',
    sentBody: 'Спасибо за обращение. Команда Gáo Xanh ответит вам в течение 24 часов.',
    sendAnother: 'Отправить ещё',
    formTitle: 'Быстрое сообщение',
    nameLabel: 'Имя и фамилия',
    namePlaceholder: 'Анна Петрова',
    contactLabel: 'Email / Телефон',
    contactPlaceholder: 'you@email.com / 0905...',
    messageLabel: 'Ваш вопрос',
    messagePlaceholder: 'Хочу уточнить заказ чаши с гравировкой (100.000₫ – 120.000₫)...',
    freeShipNote: '* Бесплатная доставка по городу',
    submitBtn: 'Отправить',
  },
  zh: {
    eyebrow: '联系 Gáo Xanh',
    title: '联系我们',
    subtitle: '如需咨询企业礼品、批量刻字或产品保养，欢迎随时给我们留言。',
    emailLabel: '电子邮箱',
    phoneLabel: '电话 / Zalo',
    addressLabel: '工坊地址',
    addressText: '越南庆和省芽庄市',
    hoursLabel: '服务时间',
    hoursText: '8:00 – 21:00（周一至周日）',
    sentTitle: '留言已发送！',
    sentBody: '感谢您的联系，Gáo Xanh 团队将在 24 小时内尽快回复您。',
    sendAnother: '再发一条',
    formTitle: '快速留言',
    nameLabel: '姓名',
    namePlaceholder: '陈明安',
    contactLabel: '邮箱 / 电话',
    contactPlaceholder: 'you@email.com / 0905...',
    messageLabel: '咨询内容',
    messagePlaceholder: '我想咨询专属定制椰壳碗（100.000₫ – 120.000₫）或批量刻字...',
    freeShipNote: '* 市区内免运费',
    submitBtn: '发送留言',
  },
};

export function ContactSection() {
  const { lang } = useLanguage();
  const copy = CONTACT_COPY[lang];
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
      className="py-20 md:py-24 px-4 sm:px-6 lg:px-10 bg-[#F9F5F0] dark:bg-[#16110D] border-t border-[#E6D7C3] dark:border-[#3A2D23] transition-colors"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Info */}
          <Reveal className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C735B] dark:text-[#9FC29D] mb-2">
                {copy.eyebrow}
              </p>
              <h2 className="text-4xl sm:text-5xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0] leading-[1.06] tracking-tight">
                {copy.title}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#6E5544] dark:text-[#D1BFA9] leading-relaxed">
                {copy.subtitle}
              </p>
            </div>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#F2EBE1] dark:bg-[#231B15] border border-[#E6D7C3] dark:border-[#3E3026] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-[#5C735B] dark:text-[#9FC29D]" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#705A4A] dark:text-[#BCA68E]">
                    {copy.emailLabel}
                  </p>
                  <a
                    href="mailto:rfidplan789@gmail.com"
                    className="text-sm font-semibold text-[#2E1E14] dark:text-[#F9F5F0] hover:text-[#5C735B] dark:hover:text-[#9FC29D] transition-colors"
                  >
                    rfidplan789@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#F2EBE1] dark:bg-[#231B15] border border-[#E6D7C3] dark:border-[#3E3026] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4 text-[#5C735B] dark:text-[#9FC29D]" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#705A4A] dark:text-[#BCA68E]">
                    {copy.phoneLabel}
                  </p>
                  <a
                    href="tel:+84905765962"
                    className="text-sm font-semibold text-[#2E1E14] dark:text-[#F9F5F0] hover:text-[#5C735B] dark:hover:text-[#9FC29D] transition-colors tabular-nums"
                  >
                    0905765962
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#F2EBE1] dark:bg-[#231B15] border border-[#E6D7C3] dark:border-[#3E3026] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-[#5C735B] dark:text-[#9FC29D]" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#705A4A] dark:text-[#BCA68E]">
                    {copy.addressLabel}
                  </p>
                  <p className="text-sm font-medium text-[#2E1E14] dark:text-[#F9F5F0]">
                    {copy.addressText}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#F2EBE1] dark:bg-[#231B15] border border-[#E6D7C3] dark:border-[#3E3026] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-[#5C735B] dark:text-[#9FC29D]" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#705A4A] dark:text-[#BCA68E]">
                    {copy.hoursLabel}
                  </p>
                  <p className="text-sm font-medium text-[#2E1E14] dark:text-[#F9F5F0]">
                    {copy.hoursText}
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Right: Quick Contact Form */}
          <Reveal delayMs={100} className="lg:col-span-7">
            <div className="rounded-2xl bg-[#F2EBE1] dark:bg-[#231B15] border border-[#D9C9B4] dark:border-[#3E3026] p-6 sm:p-8 shadow-sm">
              {sent ? (
                <div className="py-10 text-center space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-[#5C735B] dark:text-[#9FC29D] mx-auto" />
                  <h3 className="text-2xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0]">
                    {copy.sentTitle}
                  </h3>
                  <p className="text-sm text-[#6E5544] dark:text-[#D1BFA9] max-w-md mx-auto">
                    {copy.sentBody}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="mt-2 inline-flex items-center gap-2 rounded-xl bg-[#4A3222] dark:bg-[#6E4B33] hover:bg-[#5C735B] text-[#F9F5F0] text-xs font-semibold px-5 py-2.5 transition-colors cursor-pointer"
                  >
                    {copy.sendAnother}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h3 className="text-2xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0] mb-1">
                    {copy.formTitle}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#4A3222] dark:text-[#EFE4D6] mb-1.5">
                        {copy.nameLabel} *
                      </label>
                      <input
                        required
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder={copy.namePlaceholder}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#18120E] border border-[#D9C9B4] dark:border-[#4A3A2E] text-sm text-[#2E1E14] dark:text-[#F9F5F0] placeholder:text-[#A4907E] dark:placeholder:text-[#8E7A68] focus:border-[#5C735B] dark:focus:border-[#9FC29D] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#4A3222] dark:text-[#EFE4D6] mb-1.5">
                        {copy.contactLabel} *
                      </label>
                      <input
                        required
                        type="text"
                        value={form.contact}
                        onChange={(e) => setForm({ ...form, contact: e.target.value })}
                        placeholder={copy.contactPlaceholder}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#18120E] border border-[#D9C9B4] dark:border-[#4A3A2E] text-sm text-[#2E1E14] dark:text-[#F9F5F0] placeholder:text-[#A4907E] dark:placeholder:text-[#8E7A68] focus:border-[#5C735B] dark:focus:border-[#9FC29D] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4A3222] dark:text-[#EFE4D6] mb-1.5">
                      {copy.messageLabel} *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder={copy.messagePlaceholder}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#18120E] border border-[#D9C9B4] dark:border-[#4A3A2E] text-sm text-[#2E1E14] dark:text-[#F9F5F0] placeholder:text-[#A4907E] dark:placeholder:text-[#8E7A68] focus:border-[#5C735B] dark:focus:border-[#9FC29D] focus:outline-none resize-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <span className="text-xs font-medium text-[#5C735B] dark:text-[#9FC29D]">
                      {copy.freeShipNote}
                    </span>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#4A3222] dark:bg-[#6E4B33] hover:bg-[#5C735B] dark:hover:bg-[#5C735B] text-[#F9F5F0] text-sm font-semibold px-6 py-3 transition-colors cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      {copy.submitBtn}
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
