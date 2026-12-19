import { Flame, Hammer, Leaf, PackageCheck, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Reveal } from './Reveal';

const STEPS_VI = [
  {
    num: '01',
    icon: Leaf,
    title: 'Tuyển chọn gáo dừa già',
    desc: 'Thu gom gáo dừa già cứng cáp sau thu hoạch từ vườn dừa địa phương, loại bỏ hoàn toàn phần gáo nứt hoặc quá mỏng.',
  },
  {
    num: '02',
    icon: Hammer,
    title: 'Cắt miệng & tạo dáng thủ công',
    desc: 'Cắt và gọt phẳng miệng chén, cân chỉnh độ sâu và đường kính cân đối để mỗi chiếc chén đều đứng vững tự nhiên.',
  },
  {
    num: '03',
    icon: Sparkles,
    title: 'Chà nhám nhiều lớp mịn màng',
    desc: 'Đánh nhám tỉ mỉ từ thô đến siêu mịn cả mặt trong lẫn mặt ngoài, giữ trọn vân gỗ dừa mộc mạc mà không gây xước tay.',
  },
  {
    num: '04',
    icon: Flame,
    title: 'Phủ dầu dừa & khắc laser',
    desc: 'Dưỡng bóng bằng dầu dừa nguyên chất an toàn cho thực phẩm, sau đó khắc laser tên riêng hoặc lồng ảnh theo yêu cầu.',
  },
  {
    num: '05',
    icon: PackageCheck,
    title: 'Kiểm định & đóng gói xanh',
    desc: 'Kiểm tra kỹ độ kín, độ nhẵn từng sản phẩm rồi bọc giấy kraft tái chế, sẵn sàng giao tận tay khách hàng.',
  },
];

const STEPS_EN = [
  {
    num: '01',
    icon: Leaf,
    title: 'Select Mature Coconut Shells',
    desc: 'We rescue thick, mature coconut shells left over from local harvests, carefully sorting out thin or cracked halves.',
  },
  {
    num: '02',
    icon: Hammer,
    title: 'Hand-Cut & Shape',
    desc: 'Artisans trim each rim and balance the base so every bowl sits naturally level with comfortable proportions.',
  },
  {
    num: '03',
    icon: Sparkles,
    title: 'Multi-Stage Sanding',
    desc: 'Inside and outside walls are sanded progressively to a velvety finish while preserving the authentic coconut grain.',
  },
  {
    num: '04',
    icon: Flame,
    title: 'Coconut Oil Polish & Laser',
    desc: 'Each shell is sealed with food-safe virgin coconut oil, then custom laser-engraved or inlaid upon request.',
  },
  {
    num: '05',
    icon: PackageCheck,
    title: 'Inspect & Eco-Pack',
    desc: 'Every finished piece is inspected for smoothness and wrapped in plastic-free recycled kraft packaging.',
  },
];

export function ProcessSection() {
  const { lang } = useLanguage();
  const steps = lang === 'vi' ? STEPS_VI : STEPS_EN;

  return (
    <section
      id="process"
      className="py-20 md:py-24 px-4 sm:px-6 lg:px-10 bg-[#F2EBE1] dark:bg-[#1B1510] border-t border-[#E6D7C3] dark:border-[#3A2D23] transition-colors"
    >
      <div className="max-w-7xl mx-auto">
        <Reveal className="max-w-2xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C735B] dark:text-[#9FC29D] mb-2">
            {lang === 'vi' ? 'Từ vườn dừa đến bàn ăn' : 'From Orchard to Table'}
          </p>
          <h2 className="text-4xl sm:text-5xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0] leading-[1.06] tracking-tight">
            {lang === 'vi' ? 'Quy trình làm sản phẩm' : 'Our Crafting Process'}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#6E5544] dark:text-[#D1BFA9] leading-relaxed">
            {lang === 'vi'
              ? 'Mỗi chiếc chén Gáo Xanh trải qua 5 công đoạn thủ công tỉ mỉ để giữ nguyên vẻ đẹp tự nhiên và độ bền theo năm tháng.'
              : 'Every Gáo Xanh piece passes through five careful handcrafting steps to preserve natural grain and lasting durability.'}
          </p>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <Reveal key={step.num} delayMs={idx * 70} className="h-full">
                <article className="h-full flex flex-col rounded-2xl bg-[#F9F5F0] dark:bg-[#231B15] border border-[#E6D7C3] dark:border-[#3E3026] p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#4A3222]/10 dark:hover:shadow-black/30">
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-serif-display text-3xl font-semibold text-[#5C735B] dark:text-[#9FC29D] tabular-nums leading-none">
                      {step.num}
                    </span>
                    <span className="w-9 h-9 rounded-full bg-[#E6D7C3]/70 dark:bg-[#33271F] flex items-center justify-center">
                      <Icon className="w-4 h-4 text-[#4A3222] dark:text-[#E6D7C3]" />
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0] leading-snug">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-[13px] text-[#6E5544] dark:text-[#D1BFA9] leading-relaxed">
                    {step.desc}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
