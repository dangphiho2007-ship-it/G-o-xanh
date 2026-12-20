import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { BowlSizeId, EngravingFontId, EngravingPosition, Product, ProductCategory } from '../types';

export type Language = 'vi' | 'en' | 'ru' | 'zh';

export const LANGUAGE_OPTIONS: Array<{ id: Language; label: string; name: string }> = [
  { id: 'vi', label: 'VI', name: 'Tiếng Việt' },
  { id: 'en', label: 'EN', name: 'English' },
  { id: 'ru', label: 'RU', name: 'Русский' },
  { id: 'zh', label: 'ZH', name: '中文' },
];

const LANG_STORAGE_KEY = 'coconut_craft_studio_lang_v1';

export interface ProductTranslation {
  name: string;
  shortTag?: string;
  dimensions: string;
  weight: string;
  capacity?: string;
  material: string;
  description: string;
  careInstructions: string[];
  ecoImpact: string;
}

export interface Translations {
  metaTitle: string;
  nav: {
    shop: string;
    customizer: string;
    process: string;
    craft: string;
    team: string;
    contact: string;
    care: string;
    bag: string;
    openMenu: string;
    closeMenu: string;
    openBagAria: (count: number) => string;
  };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    imageAlt: string;
  };
  catalog: {
    eyebrow: string;
    title: string;
    details: string;
    addToCart: string;
    categories: Record<ProductCategory, string>;
  };
  pdp: {
    closeAria: string;
    dimensions: string;
    weight: string;
    capacity: string;
    material: string;
    careTitle: string;
    decreaseQty: string;
    increaseQty: string;
    addToCart: (price: string) => string;
    buyNow: string;
    customizeSimilar: string;
  };
  customizer: {
    eyebrow: string;
    title: string;
    subtitle: string;
    canvasAria: (label: string, diameterCm: number) => string;
    dropOverlay: string;
    dragHintWithImage: string;
    dragHintEmpty: string;
    hideGuide: string;
    showGuide: string;
    caliperInner: string;
    step1Title: string;
    step2Title: string;
    step3Title: string;
    sizeLabels: Record<BowlSizeId, string>;
    radiusShort: string;
    uploadButtonTitle: string;
    uploadButtonHint: (radiusCm: number) => string;
    sampleArtBtn: string;
    sampleArtName: string;
    replaceImage: string;
    removeImageAria: string;
    zoomLabel: string;
    zoomOutAria: string;
    zoomInAria: string;
    rotateLabel: string;
    rotateLeftAria: string;
    rotateRightAria: string;
    blendLabel: string;
    blendModes: {
      multiply: string;
      overlay: string;
      'source-over': string;
    };
    opacityLabel: string;
    recenterBtn: string;
    errFileType: string;
    errFileSize: string;
    errReadFile: string;
    engravingInputLabel: string;
    engravingPlaceholder: string;
    defaultEngravingText: string;
    fontLabel: string;
    fontShort: Record<EngravingFontId, string>;
    fontFull: Record<EngravingFontId, string>;
    placementLabel: string;
    placementShort: Record<EngravingPosition, string>;
    placementFull: Record<EngravingPosition, string>;
    letterSizeLabel: string;
    summaryBowlLine: (label: string, diameterCm: number, radiusCm: number) => string;
    summaryInlayLine: string;
    summaryEngravingLine: string;
    includedLabel: string;
    customTotal: string;
    addedToBag: string;
    addCustomToCart: string;
    resetDesign: string;
  };
  craft: {
    eyebrow: string;
    title: string;
    pillar1Title: string;
    pillar1Body: string;
    pillar2Title: string;
    pillar2Body: string;
    pillar3Title: string;
    pillar3Body: string;
  };
  footer: {
    tagline: string;
    shop: string;
    customizer: string;
    process: string;
    craft: string;
    team: string;
    contact: string;
    care: string;
    copyright: string;
    shippingNote: string;
  };
  cart: {
    titleBag: (count: number) => string;
    titleCheckout: string;
    titleConfirmed: string;
    closeAria: string;
    freeShippingUnlocked: string;
    freeShippingRemaining: (amount: string) => string;
    thankYou: (name: string) => string;
    orderRecordedPre: string;
    orderRecordedMid: string;
    orderRecordedPost: string;
    continueExploring: string;
    checkoutNote: string;
    buyNow: string;
    innerCityFreeShipNote: string;
    fullName: string;
    namePlaceholder: string;
    email: string;
    emailPlaceholder: string;
    phone: string;
    phonePlaceholder: string;
    address: string;
    addressPlaceholder: string;
    ward: string;
    wardPlaceholder: string;
    city: string;
    cityPlaceholder: string;
    promoLabel: string;
    promoPlaceholder: string;
    promoApply: string;
    promoRemove: string;
    promoHint: string;
    promoInvalid: string;
    promoAppliedPct: (code: string, pct: number) => string;
    promoAppliedAmount: (code: string, amt: string) => string;
    promoAppliedShip: (code: string) => string;
    promoMinSpend: (amt: string) => string;
    discount: string;
    receiptCustomer: string;
    receiptPhone: string;
    receiptAddress: string;
    receiptPromo: string;
    emptyTitle: string;
    emptyBody: string;
    emptyCta: string;
    removeAria: (name: string) => string;
    customCategoryLabel: string;
    customName: (sizeLabel: string) => string;
    sizeMeta: (dia: number, rad: number) => string;
    engravingMeta: (text: string, font: string) => string;
    inlayMeta: (fileName: string) => string;
    defaultArtworkName: string;
    decreaseQty: string;
    increaseQty: string;
    subtotal: string;
    ecoShipping: string;
    free: string;
    total: string;
    proceedToCheckout: string;
    back: string;
    confirmOrder: (total: string) => string;
  };
  toast: {
    addedStandard: (name: string) => string;
    addedCustom: (sizeLabel: string) => string;
    viewBag: string;
    dismissAria: string;
  };
  qr: {
    label: string;
    openAria: string;
    closeAria: string;
    modalTitle: string;
    modalSubtitle: string;
    downloadPng: string;
    copyLink: string;
    copied: string;
    scanHint: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  vi: {
    metaTitle: 'Gáo xanh, dám nghĩ dám làm',
    nav: {
      shop: 'Cửa hàng',
      customizer: 'Tự thiết kế',
      process: 'Quy trình',
      craft: 'Thủ công',
      team: 'Đội ngũ',
      contact: 'Liên hệ',
      care: 'Bảo quản',
      bag: 'Giỏ hàng',
      openMenu: 'Mở menu',
      closeMenu: 'Đóng menu',
      openBagAria: (count) => `Mở giỏ hàng (${count} sản phẩm)`,
    },
    hero: {
      eyebrow: 'Thủ công tinh xảo · Gáo dừa tái sinh · Không nhựa',
      title: 'Những Chiếc Chén Gáo Dừa Cho Nhịp Sống Chậm Lành',
      subtitle:
        'Mỗi sản phẩm khởi nguồn từ gáo dừa già sau thu hoạch—được làm sạch, chà nhám mịn và dưỡng bóng bằng dầu dừa nguyên chất. Sở hữu ngay từ 40.000₫ hoặc tự thiết kế từ 100.000₫.',
      ctaPrimary: 'Tự thiết kế chén · từ 100.000₫',
      ctaSecondary: 'Xem bộ sưu tập',
      imageAlt: 'Chén gáo dừa thủ công và muỗng gỗ dừa trên vải lanh màu cát dưới nắng sớm',
    },
    catalog: {
      eyebrow: 'Bộ sưu tập thủ công',
      title: 'Chế Tác Từ Gáo Dừa Tái Sinh',
      details: 'Chi tiết',
      addToCart: 'Thêm vào giỏ',
      categories: {
        All: 'Tất cả',
        'Classic Bowls': 'Chén dừa cổ điển',
        'Large Soup Bowls': 'Tô canh dừa lớn',
        Planters: 'Chậu trồng cây',
        Accessories: 'Phụ kiện',
      },
    },
    pdp: {
      closeAria: 'Đóng chi tiết sản phẩm',
      dimensions: 'Kích thước',
      weight: 'Trọng lượng',
      capacity: 'Dung tích',
      material: 'Chất liệu',
      careTitle: 'Hướng dẫn bảo quản',
      decreaseQty: 'Giảm số lượng',
      increaseQty: 'Tăng số lượng',
      addToCart: (price) => `Thêm vào giỏ · ${price}`,
      buyNow: 'Mua ngay',
      customizeSimilar: 'Tự thiết kế chén riêng · Vừa 100.000₫ · Lớn 120.000₫',
    },
    customizer: {
      eyebrow: 'Xưởng thiết kế cá nhân hóa · 100.000₫ – 120.000₫',
      title: 'Tự Thiết Kế Chén Gáo Dừa Của Bạn',
      subtitle:
        'Chọn cỡ Vừa (100.000₫) hoặc Lớn (120.000₫), in hình nghệ thuật trong lòng tô và khắc chữ kèm logo Gáo Xanh ở mặt trước — giá đã trọn gói.',
      canvasAria: (label, d) => `Bản xem trước chén dừa cỡ ${label} (${d}cm)`,
      dropOverlay: 'Thả ảnh vào đây để lồng trong lòng chén',
      dragHintWithImage: 'Kéo trực tiếp trong lòng chén để căn vị trí · tự động cắt theo viền',
      dragHintEmpty: 'Tải ảnh PNG, JPG hoặc WebP để xem trước trong lòng gáo dừa',
      hideGuide: 'Ẩn đường đo',
      showGuide: 'Hiện đường đo',
      caliperInner: 'bán kính trong',
      step1Title: '1. Kích cỡ & Bán kính tô',
      step2Title: '2. Hình in nghệ thuật trong lòng tô',
      step3Title: '3. Khắc chữ & Logo thương hiệu (mặt trước)',
      sizeLabels: {
        small: 'Nhỏ',
        medium: 'Vừa',
        large: 'Lớn',
      },
      radiusShort: 'r',
      uploadButtonTitle: 'Tải ảnh của bạn (PNG, JPG, WebP)',
      uploadButtonHint: (r) => `Tự động bo tròn vừa khít bán kính trong ${r} cm của lòng chén`,
      sampleArtBtn: 'Thử mẫu họa tiết lá nhiệt đới',
      sampleArtName: 'hoa-tiet-la-nhiet-doi.svg',
      replaceImage: 'Đổi ảnh',
      removeImageAria: 'Xóa ảnh đã tải',
      zoomLabel: 'Thu phóng (Tỉ lệ)',
      zoomOutAria: 'Thu nhỏ',
      zoomInAria: 'Phóng to',
      rotateLabel: 'Xoay ảnh',
      rotateLeftAria: 'Xoay trái 15 độ',
      rotateRightAria: 'Xoay phải 15 độ',
      blendLabel: 'Hòa trộn vân gỗ',
      blendModes: {
        multiply: 'Vân gỗ',
        overlay: 'Dịu nhẹ',
        'source-over': 'Rõ nét',
      },
      opacityLabel: 'Độ đậm nhạt',
      recenterBtn: 'Căn giữa lại ảnh',
      errFileType: 'Vui lòng chọn tệp ảnh PNG, JPG hoặc WebP.',
      errFileSize: 'Dung lượng ảnh phải nhỏ hơn 12 MB.',
      errReadFile: 'Không thể đọc tệp ảnh này.',
      engravingInputLabel: 'Tên, ngày kỷ niệm hoặc câu ngắn',
      engravingPlaceholder: 'VD: Minh & An · 2026',
      defaultEngravingText: 'Nắng Sớm Dịu Êm',
      fontLabel: 'Kiểu chữ khắc',
      fontShort: {
        script: 'Viết tay',
        sans: 'Tối giản',
        serif: 'Cổ điển',
      },
      fontFull: {
        script: 'Viết tay mộc mạc',
        sans: 'Sans tối giản',
        serif: 'Serif cổ điển',
      },
      placementLabel: 'Vị trí khắc (mặt trước)',
      placementShort: {
        'rim-bottom': 'Gần đế',
        'rim-top': 'Gần miệng',
        center: 'Giữa thân',
      },
      placementFull: {
        'rim-bottom': 'Mặt trước (gần đế)',
        'rim-top': 'Mặt trước (gần miệng)',
        center: 'Mặt trước (giữa thân)',
      },
      letterSizeLabel: 'Cỡ chữ',
      summaryBowlLine: (label, d, r) => `Chén thiết kế cỡ ${label} (${d} cm / r ${r} cm)`,
      summaryInlayLine: 'In hình trong lòng tô',
      summaryEngravingLine: 'Khắc chữ & Logo mặt trước',
      includedLabel: 'Đã gồm',
      customTotal: 'Giá trọn gói thiết kế',
      addedToBag: 'Đã thêm vào giỏ',
      addCustomToCart: 'Thêm chén thiết kế vào giỏ',
      resetDesign: 'Làm mới thiết kế',
    },
    craft: {
      eyebrow: 'Quy trình & Bền vững',
      title: 'Không Chặt Cây Mới. Mỗi Sản Phẩm Đều Trường Tồn.',
      pillar1Title: 'Tái sinh sau thu hoạch',
      pillar1Body:
        'Gáo dừa được thu gom từ các vườn dừa gia đình sau khi lấy nước và cơm dừa—giúp giảm hàng trăm ký phế phẩm nông nghiệp bị đốt bỏ mỗi tháng.',
      pillar2Title: 'Dưỡng dầu dừa nguyên chất',
      pillar2Body:
        'Chúng tôi tuyệt đối không dùng sơn bóng tổng hợp hay nhựa epoxy. Mỗi chiếc chén được đánh bóng hai lớp dầu dừa ép lạnh an toàn thực phẩm.',
      pillar3Title: 'Chăm sóc đơn giản',
      pillar3Body:
        'Rửa nhẹ bằng tay với nước ấm, lau khô và tránh máy rửa chén hay lò vi sóng. Thoa nhẹ vài giọt dầu dừa sau vài tuần để giữ sắc nâu ấm tự nhiên.',
    },
    footer: {
      tagline: 'Chén gáo dừa, chậu cây và đồ dùng gỗ dừa thủ công thân thiện môi trường.',
      shop: 'Bộ sưu tập',
      customizer: 'Tự thiết kế chén',
      process: 'Quy trình',
      craft: 'Thủ công',
      team: 'Đội ngũ',
      contact: 'Liên hệ',
      care: 'Bảo quản',
      copyright: '© 2026 Gáo Xanh. Bảo lưu mọi quyền.',
      shippingNote: 'Đóng gói không nhựa · Miễn phí giao hàng cho đơn từ 150.000₫',
    },
    cart: {
      titleBag: (count) => `Giỏ hàng (${count})`,
      titleCheckout: 'Thông tin đặt hàng',
      titleConfirmed: 'Đặt hàng thành công',
      closeAria: 'Đóng giỏ hàng',
      freeShippingUnlocked: 'Bạn đã được miễn phí giao hàng xanh',
      freeShippingRemaining: (amt) => `Mua thêm ${amt} để được miễn phí giao hàng`,
      thankYou: (name) => `Cảm ơn bạn, ${name}!`,
      orderRecordedPre: 'Đơn hàng ',
      orderRecordedMid: ' đã được ghi nhận tại bản demo. Xác nhận gửi tới ',
      orderRecordedPost: '.',
      continueExploring: 'Tiếp tục mua sắm',
      checkoutNote:
        'Mọi sản phẩm được gói bằng giấy kraft tái chế, không dùng băng keo nhựa. Đặt hàng demo—không cần thanh toán thẻ.',
      buyNow: 'Mua ngay',
      innerCityFreeShipNote: '* Free ship khu vực nội thành',
      fullName: 'Họ và tên',
      namePlaceholder: 'Nguyễn Minh Anh',
      email: 'Email',
      emailPlaceholder: 'rfidplan789@gmail.com',
      phone: 'Số điện thoại',
      phonePlaceholder: '0905765962',
      address: 'Địa chỉ nhà',
      addressPlaceholder: 'Số 48 Đường Dừa Xanh',
      ward: 'Phường / Xã',
      wardPlaceholder: 'Phường Lộc Thọ',
      city: 'Thành phố / Tỉnh',
      cityPlaceholder: 'Nha Trang',
      promoLabel: 'Mã giảm giá',
      promoPlaceholder: 'Nhập mã (VD: GAOXANH10)',
      promoApply: 'Áp dụng',
      promoRemove: 'Bỏ mã',
      promoHint: 'Mã thử: GAOXANH10 (-10%) · XANH10K (-10.000₫) · FREESHIP',
      promoInvalid: 'Mã giảm giá chưa hợp lệ.',
      promoAppliedPct: (code, pct) => `Đã áp dụng ${code} (giảm ${pct}%)`,
      promoAppliedAmount: (code, amt) => `Đã áp dụng ${code} (giảm ${amt})`,
      promoAppliedShip: (code) => `Đã áp dụng ${code} (miễn phí giao hàng)`,
      promoMinSpend: (amt) => `Mã này áp dụng cho đơn từ ${amt}.`,
      discount: 'Giảm giá',
      receiptCustomer: 'Khách hàng',
      receiptPhone: 'SĐT',
      receiptAddress: 'Địa chỉ',
      receiptPromo: 'Mã giảm giá',
      emptyTitle: 'Giỏ hàng của bạn đang trống',
      emptyBody: 'Khám phá bộ sưu tập gáo dừa thủ công hoặc tự thiết kế một chiếc chén khắc tên riêng.',
      emptyCta: 'Tự thiết kế chén',
      removeAria: (name) => `Xóa ${name}`,
      customCategoryLabel: 'Thiết kế riêng',
      customName: (sizeLabel) => `Chén dừa thiết kế cỡ ${sizeLabel}`,
      sizeMeta: (d, r) => `Kích cỡ: ${d} cm / r ${r} cm`,
      engravingMeta: (text, font) => `Khắc chữ: “${text}” (${font})`,
      inlayMeta: (file) => `Hình in: ${file}`,
      defaultArtworkName: 'Ảnh tùy chỉnh',
      decreaseQty: 'Giảm số lượng',
      increaseQty: 'Tăng số lượng',
      subtotal: 'Tạm tính',
      ecoShipping: 'Phí giao hàng xanh',
      free: 'Miễn phí',
      total: 'Tổng cộng',
      proceedToCheckout: 'Mua hàng / Đặt hàng',
      back: 'Quay lại',
      confirmOrder: (total) => `Xác nhận đặt hàng · ${total}`,
    },
    toast: {
      addedStandard: (name) => `Đã thêm “${name}” vào giỏ hàng`,
      addedCustom: (sizeLabel) => `Đã thêm chén thiết kế cỡ ${sizeLabel} vào giỏ`,
      viewBag: 'Xem giỏ',
      dismissAria: 'Đóng thông báo',
    },
    qr: {
      label: 'Web Gáo Xanh',
      openAria: 'Mở mã QR Web Gáo Xanh',
      closeAria: 'Đóng mã QR',
      modalTitle: 'Web Gáo Xanh',
      modalSubtitle: 'Quét mã để mở trang cửa hàng và xưởng thiết kế chén gáo dừa trên điện thoại.',
      downloadPng: 'Tải ảnh QR (PNG)',
      copyLink: 'Sao chép liên kết',
      copied: 'Đã sao chép',
      scanHint: 'Quét bằng camera điện thoại',
    },
  },
  en: {
    metaTitle: 'Gáo Xanh — Handcrafted Coconut Shell Homeware',
    nav: {
      shop: 'Shop',
      customizer: 'Customizer',
      process: 'Process',
      craft: 'Our Craft',
      team: 'Team',
      contact: 'Contact',
      care: 'Care',
      bag: 'Bag',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      openBagAria: (count) => `Open shopping bag (${count} items)`,
    },
    hero: {
      eyebrow: 'Hand-Turned · Reclaimed Coconut Shells · Zero Plastic',
      title: 'Earth-Shaped Bowls for Slow Daily Rituals',
      subtitle:
        'Every vessel begins as a discarded orchard coconut shell—cleaned, sanded smooth, and sealed with pure virgin coconut oil. Ready pieces from 40.000₫ or custom bowls from 100.000₫.',
      ctaPrimary: 'Custom Bowl · from 100.000₫',
      ctaSecondary: 'Shop Collection',
      imageAlt: 'Handcrafted coconut shell bowls and carved wood spoon resting on sand linen in warm morning sunlight',
    },
    catalog: {
      eyebrow: 'Handcrafted Collection',
      title: 'Shaped From Reclaimed Shells',
      details: 'Details',
      addToCart: 'Add to Cart',
      categories: {
        All: 'All',
        'Classic Bowls': 'Classic Bowls',
        'Large Soup Bowls': 'Large Soup Bowls',
        Planters: 'Planters',
        Accessories: 'Accessories',
      },
    },
    pdp: {
      closeAria: 'Close product details',
      dimensions: 'Dimensions',
      weight: 'Weight',
      capacity: 'Capacity',
      material: 'Material',
      careTitle: 'Care Instructions',
      decreaseQty: 'Decrease quantity',
      increaseQty: 'Increase quantity',
      addToCart: (price) => `Add to Cart · ${price}`,
      buyNow: 'Buy Now',
      customizeSimilar: 'Customize Your Own Bowl · Medium 100.000₫ · Large 120.000₫',
    },
    customizer: {
      eyebrow: 'Bespoke Workshop · 100.000₫ – 120.000₫',
      title: 'Customize Your Own Coconut Bowl',
      subtitle:
        'Choose Medium (100.000₫) or Large (120.000₫), place your custom artwork inside the cavity, and engrave your text beside the Gáo Xanh logo on the front — all-inclusive.',
      canvasAria: (label, d) => `Interactive preview of ${label} (${d}cm) coconut bowl`,
      dropOverlay: 'Drop image to place inside bowl',
      dragHintWithImage: 'Drag inside the bowl to reposition · clipped to inner rim',
      dragHintEmpty: 'Upload PNG, JPG, or WebP artwork to preview inside the shell',
      hideGuide: 'Hide caliper guide',
      showGuide: 'Show caliper guide',
      caliperInner: 'inner r',
      step1Title: '1. Bowl Size & Radius',
      step2Title: '2. Custom Artwork Inside Bowl',
      step3Title: '3. Front Engraving & Brand Logo',
      sizeLabels: {
        small: 'Small',
        medium: 'Medium',
        large: 'Large',
      },
      radiusShort: 'r',
      uploadButtonTitle: 'Upload your image (PNG, JPG, WebP)',
      uploadButtonHint: (r) => `Automatically clipped to the ${r} cm inner bowl radius`,
      sampleArtBtn: 'Try sample botanical leaf artwork',
      sampleArtName: 'botanical-leaf-inlay.svg',
      replaceImage: 'Replace',
      removeImageAria: 'Remove uploaded image',
      zoomLabel: 'Zoom / Scale',
      zoomOutAria: 'Zoom out',
      zoomInAria: 'Zoom in',
      rotateLabel: 'Rotate',
      rotateLeftAria: 'Rotate left 15 degrees',
      rotateRightAria: 'Rotate right 15 degrees',
      blendLabel: 'Shell Blend',
      blendModes: {
        multiply: 'Wood',
        overlay: 'Soft',
        'source-over': 'Full',
      },
      opacityLabel: 'Opacity',
      recenterBtn: 'Re-center artwork',
      errFileType: 'Please upload a PNG, JPG, or WebP image file.',
      errFileSize: 'Image must be under 12 MB.',
      errReadFile: 'Could not read that image file.',
      engravingInputLabel: 'Name, date, or short phrase',
      engravingPlaceholder: 'e.g. Elena & Leo · 2026',
      defaultEngravingText: 'Coastal Morning',
      fontLabel: 'Engraving Font',
      fontShort: {
        script: 'Script',
        sans: 'Sans',
        serif: 'Serif',
      },
      fontFull: {
        script: 'Rustic Script',
        sans: 'Minimalist Sans',
        serif: 'Classic Serif',
      },
      placementLabel: 'Placement (Front Wall)',
      placementShort: {
        'rim-bottom': 'Lower Front',
        'rim-top': 'Upper Front',
        center: 'Center Front',
      },
      placementFull: {
        'rim-bottom': 'Front Exterior (Lower)',
        'rim-top': 'Front Exterior (Upper)',
        center: 'Front Exterior (Center)',
      },
      letterSizeLabel: 'Letter Size',
      summaryBowlLine: (label, d, r) => `Custom ${label} Bowl (${d} cm / r ${r} cm)`,
      summaryInlayLine: 'Artwork inside bowl',
      summaryEngravingLine: 'Front engraving & logo',
      includedLabel: 'Included',
      customTotal: 'All-In Custom Total',
      addedToBag: 'Added to Bag',
      addCustomToCart: 'Add Custom Bowl to Cart',
      resetDesign: 'Reset Design',
    },
    craft: {
      eyebrow: 'Our Craft & Sustainability',
      title: 'Nothing Harvested New. Everything Built to Last.',
      pillar1Title: 'Reclaimed After Harvest',
      pillar1Body:
        'Our shells are gathered from family coconut farms after the water and flesh are harvested—preventing hundreds of kilograms of agricultural shell waste from being burned each month.',
      pillar2Title: 'Pure Coconut Oil Seal',
      pillar2Body:
        'We never coat bowls with synthetic lacquers or epoxy. Each shell receives two hand-buffed coats of organic cold-pressed coconut oil for a silky food-safe finish.',
      pillar3Title: 'Simple Care Ritual',
      pillar3Body:
        'Hand wash gently in lukewarm water, towel dry, and avoid dishwashers or microwaves. Rub a drop of coconut oil across the grain every few weeks to restore its rich espresso glow.',
    },
    footer: {
      tagline: 'Handcrafted coconut shell bowls, planters, and palm wood tableware.',
      shop: 'Shop Collection',
      customizer: 'Bowl Customizer',
      process: 'Process',
      craft: 'Our Craft',
      team: 'Team',
      contact: 'Contact',
      care: 'Care Guide',
      copyright: '© 2026 Gáo Xanh. All rights reserved.',
      shippingNote: 'Plastic-free packaging · Free shipping on orders over 150.000₫',
    },
    cart: {
      titleBag: (count) => `Your Bag (${count})`,
      titleCheckout: 'Order Details',
      titleConfirmed: 'Order Confirmed',
      closeAria: 'Close bag',
      freeShippingUnlocked: 'You unlocked free plastic-free shipping',
      freeShippingRemaining: (amt) => `Add ${amt} more for free shipping`,
      thankYou: (name) => `Thank you, ${name}!`,
      orderRecordedPre: 'Order ',
      orderRecordedMid: ' has been recorded in our studio demo. Confirmation sent to ',
      orderRecordedPost: '.',
      continueExploring: 'Continue Exploring',
      checkoutNote:
        'Every bowl ships wrapped in shredded kraft paper with zero plastic tape. Demo checkout—no card required.',
      buyNow: 'Buy Now',
      innerCityFreeShipNote: '* Free shipping within inner city areas',
      fullName: 'Full Name',
      namePlaceholder: 'Maya Lin',
      email: 'Email',
      emailPlaceholder: 'rfidplan789@gmail.com',
      phone: 'Phone Number',
      phonePlaceholder: '0905765962',
      address: 'Street Address',
      addressPlaceholder: '48 Banyan Lane',
      ward: 'Ward / District',
      wardPlaceholder: 'Loc Tho Ward',
      city: 'City / Province',
      cityPlaceholder: 'Nha Trang',
      promoLabel: 'Discount Code',
      promoPlaceholder: 'Enter code (e.g. GAOXANH10)',
      promoApply: 'Apply',
      promoRemove: 'Remove',
      promoHint: 'Try: GAOXANH10 (-10%) · XANH10K (-10.000₫) · FREESHIP',
      promoInvalid: 'Invalid discount code.',
      promoAppliedPct: (code, pct) => `Applied ${code} (${pct}% off)`,
      promoAppliedAmount: (code, amt) => `Applied ${code} (${amt} off)`,
      promoAppliedShip: (code) => `Applied ${code} (free shipping)`,
      promoMinSpend: (amt) => `This code requires orders of ${amt}+.`,
      discount: 'Discount',
      receiptCustomer: 'Customer',
      receiptPhone: 'Phone',
      receiptAddress: 'Address',
      receiptPromo: 'Promo Code',
      emptyTitle: 'Your bag is empty',
      emptyBody: 'Browse our handcrafted shell vessels or design your own engraved coconut bowl.',
      emptyCta: 'Customize a Bowl',
      removeAria: (name) => `Remove ${name}`,
      customCategoryLabel: 'Custom Studio',
      customName: (sizeLabel) => `Custom ${sizeLabel} Coconut Bowl`,
      sizeMeta: (d, r) => `Size: ${d} cm dia / r ${r} cm`,
      engravingMeta: (text, font) => `Engraving: “${text}” (${font})`,
      inlayMeta: (file) => `Artwork: ${file}`,
      defaultArtworkName: 'Custom artwork',
      decreaseQty: 'Decrease quantity',
      increaseQty: 'Increase quantity',
      subtotal: 'Subtotal',
      ecoShipping: 'Eco Shipping',
      free: 'Free',
      total: 'Total',
      proceedToCheckout: 'Buy Now / Checkout',
      back: 'Back',
      confirmOrder: (total) => `Confirm Order · ${total}`,
    },
    toast: {
      addedStandard: (name) => `Added "${name}" to your bag`,
      addedCustom: (sizeLabel) => `Custom ${sizeLabel} bowl added to your bag`,
      viewBag: 'View bag',
      dismissAria: 'Dismiss notification',
    },
    qr: {
      label: 'Web Gáo Xanh',
      openAria: 'Open Web Gáo Xanh QR code',
      closeAria: 'Close QR code',
      modalTitle: 'Web Gáo Xanh',
      modalSubtitle: 'Scan to open the storefront and custom coconut bowl workshop on your phone.',
      downloadPng: 'Download QR (PNG)',
      copyLink: 'Copy link',
      copied: 'Copied',
      scanHint: 'Scan with your phone camera',
    },
  },
  ru: {
    metaTitle: 'Gáo Xanh — Изделия ручной работы из кокосовой скорлупы',
    nav: {
      shop: 'Каталог',
      customizer: 'Конструктор',
      process: 'Процесс',
      craft: 'Ремесло',
      team: 'Команда',
      contact: 'Контакты',
      care: 'Уход',
      bag: 'Корзина',
      openMenu: 'Открыть меню',
      closeMenu: 'Закрыть меню',
      openBagAria: (count) => `Открыть корзину (${count})`,
    },
    hero: {
      eyebrow: 'Ручная работа · Кокосовая скорлупа · Без пластика',
      title: 'Чаши из кокоса для тёплых ежедневных ритуалов',
      subtitle:
        'Каждое изделие создаётся из зрелой скорлупы кокоса — отшлифовано вручную и покрыто натуральным кокосовым маслом. Готовые изделия от 40.000₫, индивидуальный дизайн — от 100.000₫.',
      ctaPrimary: 'Свой дизайн · от 100.000₫',
      ctaSecondary: 'Смотреть каталог',
      imageAlt: 'Кокосовые чаши ручной работы и деревянная ложка на льняной ткани',
    },
    catalog: {
      eyebrow: 'Коллекция ручной работы',
      title: 'Создано из природной скорлупы',
      details: 'Подробнее',
      addToCart: 'В корзину',
      categories: {
        All: 'Все',
        'Classic Bowls': 'Классические чаши',
        'Large Soup Bowls': 'Глубокие суповые',
        Planters: 'Кашпо',
        Accessories: 'Аксессуары',
      },
    },
    pdp: {
      closeAria: 'Закрыть карточку товара',
      dimensions: 'Размеры',
      weight: 'Вес',
      capacity: 'Объём',
      material: 'Материал',
      careTitle: 'Рекомендации по уходу',
      decreaseQty: 'Уменьшить количество',
      increaseQty: 'Увеличить количество',
      addToCart: (price) => `В корзину · ${price}`,
      buyNow: 'Купить сейчас',
      customizeSimilar: 'Создать свою чашу · Средняя 100.000₫ · Большая 120.000₫',
    },
    customizer: {
      eyebrow: 'Мастерская дизайна · 100.000₫ – 120.000₫',
      title: 'Создайте свою кокосовую чашу',
      subtitle:
        'Выберите размер Средняя (100.000₫) или Большая (120.000₫), загрузите рисунок внутрь чаши и добавьте гравировку с логотипом Gáo Xanh спереди.',
      canvasAria: (label, d) => `Предпросмотр чаши ${label} (${d} см)`,
      dropOverlay: 'Перетащите фото, чтобы разместить внутри чаши',
      dragHintWithImage: 'Перетаскивайте внутри чаши · автоматическая круглая обрезка',
      dragHintEmpty: 'Загрузите PNG, JPG или WebP для предпросмотра внутри чаши',
      hideGuide: 'Скрыть сетку',
      showGuide: 'Показать сетку',
      caliperInner: 'внутр. r',
      step1Title: '1. Размер и радиус чаши',
      step2Title: '2. Рисунок внутри чаши',
      step3Title: '3. Гравировка и логотип (спереди)',
      sizeLabels: {
        small: 'Малая',
        medium: 'Средняя',
        large: 'Большая',
      },
      radiusShort: 'r',
      uploadButtonTitle: 'Загрузить изображение (PNG, JPG, WebP)',
      uploadButtonHint: (r) => `Автоматическая обрезка по внутреннему радиусу ${r} см`,
      sampleArtBtn: 'Попробовать образец с листьями',
      sampleArtName: 'botanical-leaf.svg',
      replaceImage: 'Заменить',
      removeImageAria: 'Удалить изображение',
      zoomLabel: 'Масштаб',
      zoomOutAria: 'Уменьшить',
      zoomInAria: 'Увеличить',
      rotateLabel: 'Поворот',
      rotateLeftAria: 'Повернуть влево на 15°',
      rotateRightAria: 'Повернуть вправо на 15°',
      blendLabel: 'Наложение',
      blendModes: {
        multiply: 'Дерево',
        overlay: 'Мягко',
        'source-over': 'Чётко',
      },
      opacityLabel: 'Непрозрачность',
      recenterBtn: 'По центру',
      errFileType: 'Пожалуйста, выберите PNG, JPG или WebP.',
      errFileSize: 'Размер файла должен быть меньше 12 МБ.',
      errReadFile: 'Не удалось прочитать изображение.',
      engravingInputLabel: 'Имя, дата или короткая фраза',
      engravingPlaceholder: 'Напр.: Анна и Лев · 2026',
      defaultEngravingText: 'Утреннее тепло',
      fontLabel: 'Шрифт гравировки',
      fontShort: {
        script: 'Рукописный',
        sans: 'Минимал',
        serif: 'Классика',
      },
      fontFull: {
        script: 'Рукописный шрифт',
        sans: 'Минималистичный Sans',
        serif: 'Классический Serif',
      },
      placementLabel: 'Положение (спереди)',
      placementShort: {
        'rim-bottom': 'Внизу',
        'rim-top': 'Вверху',
        center: 'По центру',
      },
      placementFull: {
        'rim-bottom': 'Спереди (ниже)',
        'rim-top': 'Спереди (выше)',
        center: 'Спереди (центр)',
      },
      letterSizeLabel: 'Размер шрифта',
      summaryBowlLine: (label, d, r) => `Чаша ${label} (${d} см / r ${r} см)`,
      summaryInlayLine: 'Рисунок внутри чаши',
      summaryEngravingLine: 'Гравировка и логотип спереди',
      includedLabel: 'Включено',
      customTotal: 'Итого за дизайн',
      addedToBag: 'Добавлено',
      addCustomToCart: 'Добавить в корзину',
      resetDesign: 'Сбросить',
    },
    craft: {
      eyebrow: 'Ремесло и экология',
      title: 'Ни одного срубленного дерева. Сделано надолго.',
      pillar1Title: 'Вторая жизнь скорлупы',
      pillar1Body:
        'Мы собираем скорлупу на семейных фермах после сбора урожая, предотвращая сжигание сотен килограммов природных отходов.',
      pillar2Title: 'Чистое кокосовое масло',
      pillar2Body:
        'Без синтетического лака и эпоксидной смолы — только два слоя органического кокосового масла холодного отжима.',
      pillar3Title: 'Простой уход',
      pillar3Body:
        'Мойте вручную в тёплой воде, вытирайте насухо и избегайте посудомойки и микроволновки. Периодически протирайте каплей кокосового масла.',
    },
    footer: {
      tagline: 'Кокосовые чаши, кашпо и посуда из пальмового дерева ручной работы.',
      shop: 'Каталог',
      customizer: 'Конструктор',
      process: 'Процесс',
      craft: 'Ремесло',
      team: 'Команда',
      contact: 'Контакты',
      care: 'Уход',
      copyright: '© 2026 Gáo Xanh. Все права защищены.',
      shippingNote: 'Без пластика · Бесплатная доставка от 150.000₫',
    },
    cart: {
      titleBag: (count) => `Корзина (${count})`,
      titleCheckout: 'Оформление заказа',
      titleConfirmed: 'Заказ оформлен',
      closeAria: 'Закрыть корзину',
      freeShippingUnlocked: 'Бесплатная эко-доставка активирована',
      freeShippingRemaining: (amt) => `Добавьте ещё ${amt} для бесплатной доставки`,
      thankYou: (name) => `Спасибо, ${name}!`,
      orderRecordedPre: 'Заказ ',
      orderRecordedMid: ' зарегистрирован в демо-режиме. Подтверждение отправлено на ',
      orderRecordedPost: '.',
      continueExploring: 'Продолжить покупки',
      checkoutNote: 'Упаковка в переработанную крафт-бумагу без пластика. Демо-оформление без оплаты картой.',
      buyNow: 'Купить сейчас',
      innerCityFreeShipNote: '* Бесплатная доставка по городу',
      fullName: 'ФИО',
      namePlaceholder: 'Анна Петрова',
      email: 'Email',
      emailPlaceholder: 'rfidplan789@gmail.com',
      phone: 'Телефон',
      phonePlaceholder: '0905765962',
      address: 'Адрес',
      addressPlaceholder: 'Ул. Чан Фу, 48',
      ward: 'Район',
      wardPlaceholder: 'Лок Тхо',
      city: 'Город',
      cityPlaceholder: 'Нячанг',
      promoLabel: 'Промокод',
      promoPlaceholder: 'Например: GAOXANH10',
      promoApply: 'Применить',
      promoRemove: 'Удалить',
      promoHint: 'Промокоды: GAOXANH10 (-10%) · XANH10K (-10.000₫) · FREESHIP',
      promoInvalid: 'Неверный промокод.',
      promoAppliedPct: (code, pct) => `Применён ${code} (-${pct}%)`,
      promoAppliedAmount: (code, amt) => `Применён ${code} (-${amt})`,
      promoAppliedShip: (code) => `Применён ${code} (бесплатная доставка)`,
      promoMinSpend: (amt) => `Минимальная сумма заказа: ${amt}.`,
      discount: 'Скидка',
      receiptCustomer: 'Клиент',
      receiptPhone: 'Телефон',
      receiptAddress: 'Адрес',
      receiptPromo: 'Промокод',
      emptyTitle: 'Корзина пуста',
      emptyBody: 'Выберите изделие из каталога или создайте чашу с собственным дизайном.',
      emptyCta: 'Создать чашу',
      removeAria: (name) => `Удалить ${name}`,
      customCategoryLabel: 'Индивидуальный заказ',
      customName: (sizeLabel) => `Кокосовая чаша (${sizeLabel})`,
      sizeMeta: (d, r) => `Размер: Ø ${d} см / r ${r} см`,
      engravingMeta: (text, font) => `Гравировка: «${text}» (${font})`,
      inlayMeta: (file) => `Рисунок: ${file}`,
      defaultArtworkName: 'Ваш рисунок',
      decreaseQty: 'Уменьшить',
      increaseQty: 'Увеличить',
      subtotal: 'Подытог',
      ecoShipping: 'Эко-доставка',
      free: 'Бесплатно',
      total: 'Итого',
      proceedToCheckout: 'Оформить заказ',
      back: 'Назад',
      confirmOrder: (total) => `Подтвердить · ${total}`,
    },
    toast: {
      addedStandard: (name) => `«${name}» добавлено в корзину`,
      addedCustom: (sizeLabel) => `Индивидуальная чаша (${sizeLabel}) в корзине`,
      viewBag: 'Открыть',
      dismissAria: 'Закрыть',
    },
    qr: {
      label: 'Web Gáo Xanh',
      openAria: 'Открыть QR-код Web Gáo Xanh',
      closeAria: 'Закрыть QR-код',
      modalTitle: 'Web Gáo Xanh',
      modalSubtitle: 'Отсканируйте код, чтобы открыть магазин и конструктор на телефоне.',
      downloadPng: 'Скачать QR (PNG)',
      copyLink: 'Копировать ссылку',
      copied: 'Скопировано',
      scanHint: 'Наведите камеру телефона',
    },
  },
  zh: {
    metaTitle: 'Gáo Xanh — 手工椰壳生活器皿',
    nav: {
      shop: '商店',
      customizer: '定制工坊',
      process: '工艺流程',
      craft: '环保理念',
      team: '团队介绍',
      contact: '联系我们',
      care: '保养',
      bag: '购物袋',
      openMenu: '打开菜单',
      closeMenu: '关闭菜单',
      openBagAria: (count) => `打开购物袋（${count}件）`,
    },
    hero: {
      eyebrow: '手工打磨 · 再生椰壳 · 零塑料',
      title: '源自自然的椰壳碗，陪伴慢生活每一刻',
      subtitle:
        '每件器皿均取材于采收后的成熟椰壳，经手工打磨并以初榨椰子油润泽保护。成品 40.000₫ 起，专属定制 100.000₫ 起。',
      ctaPrimary: '定制椰壳碗 · 100.000₫ 起',
      ctaSecondary: '浏览系列',
      imageAlt: '阳光下的手工椰壳碗与椰木勺',
    },
    catalog: {
      eyebrow: '手工系列',
      title: '再生椰壳匠心打造',
      details: '详情',
      addToCart: '加入购物袋',
      categories: {
        All: '全部',
        'Classic Bowls': '经典椰壳碗',
        'Large Soup Bowls': '加深汤碗',
        Planters: '吊篮花盆',
        Accessories: '餐具配件',
      },
    },
    pdp: {
      closeAria: '关闭商品详情',
      dimensions: '尺寸',
      weight: '重量',
      capacity: '容量',
      material: '材质',
      careTitle: '保养说明',
      decreaseQty: '减少数量',
      increaseQty: '增加数量',
      addToCart: (price) => `加入购物袋 · ${price}`,
      buyNow: '立即购买',
      customizeSimilar: '定制专属椰壳碗 · 中号 100.000₫ · 大号 120.000₫',
    },
    customizer: {
      eyebrow: '个性化定制工坊 · 100.000₫ – 120.000₫',
      title: '定制你的专属椰壳碗',
      subtitle:
        '选择中号（100.000₫）或大号（120.000₫），在碗内定制艺术图案，并在碗身正面激光雕刻文字与 Gáo Xanh 标志 — 全包价。',
      canvasAria: (label, d) => `${label}号椰壳碗（${d}厘米）预览`,
      dropOverlay: '松开即可将图片放入碗内',
      dragHintWithImage: '在碗内拖动调整位置 · 自动圆形裁剪',
      dragHintEmpty: '上传 PNG、JPG 或 WebP 图片预览碗内效果',
      hideGuide: '隐藏标尺',
      showGuide: '显示标尺',
      caliperInner: '内半径',
      step1Title: '1. 选择碗尺寸与半径',
      step2Title: '2. 碗内定制印花图案',
      step3Title: '3. 正面刻字与品牌标志',
      sizeLabels: {
        small: '小号',
        medium: '中号',
        large: '大号',
      },
      radiusShort: 'r',
      uploadButtonTitle: '上传图片 (PNG, JPG, WebP)',
      uploadButtonHint: (r) => `自动按碗内半径 ${r} cm 圆形裁剪`,
      sampleArtBtn: '试用热带叶片图案',
      sampleArtName: 'botanical-leaf.svg',
      replaceImage: '更换',
      removeImageAria: '删除图片',
      zoomLabel: '缩放比例',
      zoomOutAria: '缩小',
      zoomInAria: '放大',
      rotateLabel: '旋转角度',
      rotateLeftAria: '向左旋转15°',
      rotateRightAria: '向右旋转15°',
      blendLabel: '融合模式',
      blendModes: {
        multiply: '木纹',
        overlay: '柔和',
        'source-over': '清晰',
      },
      opacityLabel: '不透明度',
      recenterBtn: '居中对齐',
      errFileType: '请上传 PNG、JPG 或 WebP 格式图片。',
      errFileSize: '图片大小须小于 12 MB。',
      errReadFile: '无法读取该图片文件。',
      engravingInputLabel: '名字、纪念日或短句',
      engravingPlaceholder: '例如：林安 · 2026',
      defaultEngravingText: '晨光温柔',
      fontLabel: '雕刻字体',
      fontShort: {
        script: '手写',
        sans: '简约',
        serif: '古典',
      },
      fontFull: {
        script: '手写体',
        sans: '简约无衬线',
        serif: '古典衬线',
      },
      placementLabel: '刻字位置（正面）',
      placementShort: {
        'rim-bottom': '偏下',
        'rim-top': '偏上',
        center: '居中',
      },
      placementFull: {
        'rim-bottom': '正面下方',
        'rim-top': '正面上方',
        center: '正面居中',
      },
      letterSizeLabel: '字体大小',
      summaryBowlLine: (label, d, r) => `${label}定制碗（${d} cm / r ${r} cm）`,
      summaryInlayLine: '碗内定制图案',
      summaryEngravingLine: '正面刻字与标志',
      includedLabel: '已含',
      customTotal: '定制一口价',
      addedToBag: '已加入',
      addCustomToCart: '加入定制碗',
      resetDesign: '重置设计',
    },
    craft: {
      eyebrow: '工艺与环保',
      title: '不砍伐新树，每一件都经久耐用。',
      pillar1Title: '采收后再利用',
      pillar1Body: '从家庭椰园收集采摘后的椰壳，每月减少数百公斤农业废弃物焚烧。',
      pillar2Title: '纯椰子油养护',
      pillar2Body: '绝不使用合成漆或环氧树脂，仅用两层冷压有机椰子油手工抛光，安全环保。',
      pillar3Title: '简单日常保养',
      pillar3Body: '温水轻柔手洗并擦干，避免洗碗机与微波炉；隔几周涂抹几滴椰子油即可焕新。',
    },
    footer: {
      tagline: '环保手工椰壳碗、花盆与椰木餐具。',
      shop: '商品系列',
      customizer: '定制工坊',
      process: '工艺流程',
      craft: '环保理念',
      team: '团队介绍',
      contact: '联系我们',
      care: '保养指南',
      copyright: '© 2026 Gáo Xanh. 保留所有权利。',
      shippingNote: '无塑包装 · 满 150.000₫ 免运费',
    },
    cart: {
      titleBag: (count) => `购物袋（${count}）`,
      titleCheckout: '填写订单信息',
      titleConfirmed: '下单成功',
      closeAria: '关闭购物袋',
      freeShippingUnlocked: '已享免费环保配送',
      freeShippingRemaining: (amt) => `再买 ${amt} 即可免运费`,
      thankYou: (name) => `感谢您，${name}！`,
      orderRecordedPre: '订单 ',
      orderRecordedMid: ' 已记录（演示模式），确认信息已发送至 ',
      orderRecordedPost: '。',
      continueExploring: '继续逛逛',
      checkoutNote: '全部采用再生牛皮纸包装，演示结账无需银行卡。',
      buyNow: '立即购买',
      innerCityFreeShipNote: '* 市区内免运费',
      fullName: '收货人姓名',
      namePlaceholder: '陈明安',
      email: '电子邮箱',
      emailPlaceholder: 'rfidplan789@gmail.com',
      phone: '联系电话',
      phonePlaceholder: '0905765962',
      address: '详细地址',
      addressPlaceholder: '海滨路 48 号',
      ward: '街区 / 区',
      wardPlaceholder: '禄寿坊',
      city: '城市 / 省份',
      cityPlaceholder: '芽庄',
      promoLabel: '优惠码',
      promoPlaceholder: '如：GAOXANH10',
      promoApply: '使用',
      promoRemove: '移除',
      promoHint: '可用优惠码：GAOXANH10 (-10%) · XANH10K (-10.000₫) · FREESHIP',
      promoInvalid: '优惠码无效。',
      promoAppliedPct: (code, pct) => `已使用 ${code}（减 ${pct}%）`,
      promoAppliedAmount: (code, amt) => `已使用 ${code}（减 ${amt}）`,
      promoAppliedShip: (code) => `已使用 ${code}（免运费）`,
      promoMinSpend: (amt) => `需满 ${amt} 可用此优惠码。`,
      discount: '优惠',
      receiptCustomer: '收货人',
      receiptPhone: '电话',
      receiptAddress: '地址',
      receiptPromo: '优惠码',
      emptyTitle: '购物袋还是空的',
      emptyBody: '浏览手工椰壳器皿，或定制一只刻有专属名字的椰壳碗。',
      emptyCta: '去定制',
      removeAria: (name) => `移除 ${name}`,
      customCategoryLabel: '定制工坊',
      customName: (sizeLabel) => `${sizeLabel}定制椰壳碗`,
      sizeMeta: (d, r) => `尺寸：直径 ${d} cm / r ${r} cm`,
      engravingMeta: (text, font) => `刻字：“${text}”（${font}）`,
      inlayMeta: (file) => `图案：${file}`,
      defaultArtworkName: '自定义图案',
      decreaseQty: '减少',
      increaseQty: '增加',
      subtotal: '小计',
      ecoShipping: '环保运费',
      free: '免运费',
      total: '合计',
      proceedToCheckout: '去结算',
      back: '返回',
      confirmOrder: (total) => `确认下单 · ${total}`,
    },
    toast: {
      addedStandard: (name) => `已将“${name}”加入购物袋`,
      addedCustom: (sizeLabel) => `${sizeLabel}定制椰壳碗已加入购物袋`,
      viewBag: '查看',
      dismissAria: '关闭',
    },
    qr: {
      label: 'Web Gáo Xanh',
      openAria: '打开 Web Gáo Xanh 二维码',
      closeAria: '关闭二维码',
      modalTitle: 'Web Gáo Xanh',
      modalSubtitle: '扫码即可在手机上打开商店和椰壳碗定制工坊。',
      downloadPng: '下载二维码 (PNG)',
      copyLink: '复制链接',
      copied: '已复制',
      scanHint: '使用手机相机扫描',
    },
  },
};

export const PRODUCT_TRANSLATIONS_VI: Record<string, ProductTranslation> = {
  'classic-smooth-bowl': {
    name: 'Chén Gáo Dừa Đánh Bóng Cổ Điển',
    shortTag: 'Bán chạy',
    dimensions: 'ĐK 14 cm × cao 6.5 cm',
    weight: '115 g',
    capacity: '650 ml',
    material: '100% gáo dừa tái sinh, dưỡng bóng dầu dừa ép lạnh nguyên chất',
    description:
      'Được chọn từ những gáo dừa già sau thu hoạch, chà nhám mịn mượt bên trong và chỉ hoàn thiện bằng dầu dừa hữu cơ để giữ độ bóng ấm tự nhiên.',
    careInstructions: [
      'Rửa nhẹ bằng tay với nước ấm và xà phòng dịu nhẹ.',
      'Lau khô bằng khăn mềm, tránh ngâm nước và máy rửa chén.',
      'Dưỡng lại lớp bóng mượt bằng dầu dừa sau mỗi 15–20 lần sử dụng.',
      'Phù hợp cho món nguội hoặc ấm tối đa 60°C.',
    ],
    ecoImpact: 'Tái sinh 1 gáo dừa trưởng thành khỏi phế phẩm và giảm ~420 g CO₂ so với nung gốm.',
  },
  'classic-natural-duo': {
    name: 'Cặp Chén Dừa Bình Minh Thủ Công',
    shortTag: 'Bộ 2 chiếc',
    dimensions: 'ĐK 13–14 cm × cao 6 cm mỗi chén',
    weight: '220 g (cặp)',
    capacity: '600 ml mỗi chén',
    material: 'Gáo dừa tự nhiên với viền miệng vát tay tinh tế',
    description:
      'Hai chiếc chén được ghép đôi hài hòa theo đường vân gỗ dừa tự nhiên. Đáy phẳng cân bằng vững chắc trên bàn ăn cho sinh tố bát, trái cây hay ngũ cốc.',
    careInstructions: [
      'Tráng ngay sau khi dùng món có màu đậm như quả mọng hoặc nghệ.',
      'Không dùng trong lò vi sóng, lò nướng hoặc tủ đông dài ngày.',
      'Thoa dầu dừa hoặc sáp ong thực phẩm theo mùa.',
    ],
    ecoImpact: 'Chế tác theo từng mẻ nhỏ ven biển, đồng hành cùng các nghệ nhân gia đình.',
  },
  'jumbo-soup-bowl': {
    name: 'Tô Canh Gáo Dừa Sâu Lòng Cỡ Lớn',
    shortTag: 'Lòng sâu',
    dimensions: 'ĐK 16 cm × cao 9 cm',
    weight: '185 g',
    capacity: '950 ml',
    material: 'Gáo dừa lớn thành dày kèm chân đế gỗ tự nhiên',
    description:
      'Dung tích rộng rãi lý tưởng cho mì ramen, cà ri, súp nóng và salad trộn. Cắt trên phần xích đạo của những trái dừa lớn và cố định bằng vòng đế gỗ chạm tay.',
    careInstructions: [
      'An toàn cho súp và món nóng; để nước dùng sôi nguội nhẹ 1 phút trước khi múc.',
      'Rửa tay và lau khô ngay sau khi dùng.',
      'Tránh miếng cọ kim loại hoặc nước rửa chén có tính tẩy mạnh.',
    ],
    ecoImpact: 'Tận dụng những gáo dừa cỡ lớn vốn dễ bị bỏ đi làm củi đốt, không dùng nhựa resin.',
  },
  'ramen-shell-vessel': {
    name: 'Bộ Tô Nước Dùng & Vá Gỗ Dừa',
    shortTag: 'Đầu bếp yêu thích',
    dimensions: 'Tô 16 cm · Vá 22 cm',
    weight: '245 g (bộ)',
    capacity: '900 ml',
    material: 'Gáo dừa dày tái sinh kết hợp gỗ thân dừa bền vững',
    description:
      'Chiếc tô sâu lòng kết hợp cùng vá gỗ dừa chạm tay có độ cong vừa vặn để thưởng thức nước dùng. Đường vân nâu đậm riêng biệt khiến mỗi bộ đều là độc bản.',
    careInstructions: [
      'Rửa riêng tô và vá bằng tay với nước ấm pha xà phòng nhẹ.',
      'Dưỡng bóng cả hai món bằng dầu dừa để giữ màu nâu espresso sâu.',
      'Bảo quản nơi khô thoáng, tránh đặt gần nguồn nhiệt trực tiếp.',
    ],
    ecoImpact: '100% vật liệu tự nhiên phân hủy sinh học, không chặt hạ cây dừa đang sống.',
  },
  'macrame-hanging-planter': {
    name: 'Chậu Gáo Dừa Treo Dây Đay Tết Tay',
    shortTag: 'Trang trí xanh',
    dimensions: 'ĐK 14 cm · dài treo 65 cm',
    weight: '160 g',
    material: 'Gáo dừa mộc có lỗ thoát nước & dây đay tự nhiên tết tay',
    description:
      'Thành gáo thoáng khí giúp rễ sen đá, trầu bà và chuỗi ngọc phát triển khỏe mạnh. Tích hợp lỗ thoát nước chính giữa cùng dây treo đay ba nhánh chắc chắn.',
    careInstructions: [
      'Lót một lớp sỏi mỏng dưới đáy chậu để thoát nước dễ dàng.',
      'Treo trong nhà nơi có ánh sáng tán xạ hoặc hiên có mái che.',
      'Phun sương trực tiếp lên lá và để ráo nước trước khi treo lại.',
    ],
    ecoImpact: 'Thay thế chậu nhựa và dây treo tổng hợp; hoàn toàn ủ phân sinh học được.',
  },
  'tabletop-pot-holder': {
    name: 'Chậu Ốp Gáo Dừa Để Bàn',
    dimensions: 'ĐK 12 cm × cao 7.5 cm',
    weight: '125 g',
    material: 'Gáo dừa giữ vân thô bên ngoài, dưỡng dầu mịn bên trong',
    description:
      'Thiết kế làm chậu ốp tự nhiên cho các chậu rau gia vị, sen đá hoặc dương xỉ nhỏ cỡ 10 cm, che đi chiếc chậu nhựa ươm đơn điệu trên kệ sách hay bệ cửa sổ.',
    careInstructions: [
      'Kê nhẹ chậu lót hoặc lau nước đọng bên trong lòng gáo.',
      'Phủi nhẹ bề mặt ngoài bằng bàn chải lông mềm khô để giữ nét mộc.',
    ],
    ecoImpact: 'Thay thế chậu gốm nung tiêu tốn năng lượng bằng gáo dừa nhẹ bền tự nhiên.',
  },
  'palm-cutlery-duo': {
    name: 'Bộ Muỗng & Nĩa Gỗ Dừa Chạm Tay',
    shortTag: 'Không rác thải',
    dimensions: 'Dài 19 cm mỗi chiếc',
    weight: '48 g (bộ)',
    material: 'Gỗ thân dừa già tái sinh, hoàn thiện dầu thực phẩm mờ',
    description:
      'Bộ dụng cụ ăn uống cầm vừa tay được đẽo từ gỗ thân dừa già có thớ sọc nâu đen tự nhiên. Êm ái trên cả lòng gáo dừa lẫn bề mặt chén gốm sứ.',
    careInstructions: [
      'Rửa tay và lau khô ngay; tránh ngâm lâu trong bồn rửa.',
      'Thoa thêm một lớp mỏng dầu dừa khi thớ gỗ có dấu hiệu khô.',
    ],
    ecoImpact: 'Tận dụng thân dừa già ngừng cho trái với đường vân lốm đốm tự nhiên đẹp mắt.',
  },
  'shell-coaster-stand-kit': {
    name: 'Lót Ly Gáo Dừa & Đế Mây Đan Tay',
    dimensions: 'Lót ly 9.5 cm (×2) · Đế 13 cm',
    weight: '140 g (bộ)',
    material: 'Đĩa gáo dừa ép mịn & đế mây tự nhiên đan thủ công',
    description:
      'Bảo vệ mặt bàn gỗ với hai chiếc lót ly gáo dừa hơi lõm kết hợp đế mây bện tay giúp giữ các mẫu chén đáy tròn đứng vững vàng khi bày biện.',
    careInstructions: [
      'Lau sạch lót ly bằng khăn ẩm sau khi có hơi nước đọng.',
      'Giữ đế mây luôn khô ráo và cất trên mặt phẳng.',
    ],
    ecoImpact: 'Mỗi chi tiết đều tận dụng phần viền dư từ quá trình tiện chén—gần như không có phế liệu.',
  },
};

export const PRODUCT_TRANSLATIONS_RU: Record<string, ProductTranslation> = {
  'classic-smooth-bowl': {
    name: 'Классическая полированная кокосовая чаша',
    shortTag: 'Хит',
    dimensions: 'Ø 14 см × выс. 6,5 см',
    weight: '115 г',
    capacity: '650 мл',
    material: '100% переработанная кокосовая скорлупа, кокосовое масло холодного отжима',
    description: 'Отшлифована до гладкости внутри и покрыта исключительно органическим кокосовым маслом.',
    careInstructions: ['Мыть вручную тёплой водой с мягким мылом.', 'Вытирать насухо, не замачивать.', 'Обновлять слой масла каждые 15–20 использований.'],
    ecoImpact: 'Спасает 1 зрелую скорлупу и снижает выбросы CO₂ по сравнению с керамикой.',
  },
  'classic-natural-duo': {
    name: 'Набор из 2 классических кокосовых чаш',
    shortTag: 'Набор из 2',
    dimensions: 'Ø 13–14 см × выс. 6 см',
    weight: '220 г',
    capacity: '600 мл',
    material: 'Натуральная скорлупа кокоса с ручной обработкой края',
    description: 'Две гармонично подобранные чаши с устойчивым основанием для фруктов, смузи и завтраков.',
    careInstructions: ['Ополаскивать сразу после ягод или специй.', 'Не ставить в микроволновку и духовку.'],
    ecoImpact: 'Малые партии ручной работы в поддержку местных мастеров.',
  },
  'jumbo-soup-bowl': {
    name: 'Глубокая суповая чаша из кокоса',
    shortTag: 'Глубокая',
    dimensions: 'Ø 16 см × выс. 9 см',
    weight: '185 г',
    capacity: '950 мл',
    material: 'Толстостенная скорлупа крупного кокоса с деревянной подставкой',
    description: 'Просторный объём для рамена, супов, карри и салатов с устойчивым кольцевым основанием.',
    careInstructions: ['Дайте кипящему бульону остыть 1 минуту.', 'Мыть вручную и сразу сушить.'],
    ecoImpact: 'Переработка крупных оболочек без смолы и пластика.',
  },
  'ramen-shell-vessel': {
    name: 'Чаша для бульона с кокосовым половником',
    shortTag: 'Выбор шефа',
    dimensions: 'Чаша 16 см · Половник 22 см',
    weight: '245 г',
    capacity: '900 мл',
    material: 'Плотная скорлупа и древесина кокосовой пальмы',
    description: 'Глубокая чаша в комплекте с резным половником и уникальным природным узором.',
    careInstructions: ['Мыть чашу и половник отдельно.', 'Хранить в сухом проветриваемом месте.'],
    ecoImpact: '100% биоразлагаемые материалы без вырубки живых пальм.',
  },
  'macrame-hanging-planter': {
    name: 'Подвесное кокосовое кашпо на джуте',
    shortTag: 'Эко-декор',
    dimensions: 'Ø 14 см · длина 65 см',
    weight: '160 г',
    material: 'Скорлупа с дренажным отверстием и плетёный джутовый канат',
    description: 'Дышащие стенки идеальны для суккулентов и ампельных растений.',
    careInstructions: ['Насыпать на дно слой мелкой гальки.', 'Вешать при ярком рассеянном свете.'],
    ecoImpact: 'Без пластиковых горшков и синтетических шнуров.',
  },
  'tabletop-pot-holder': {
    name: 'Настольное кашпо из скорлупы кокоса',
    dimensions: 'Ø 12 см × выс. 7,5 см',
    weight: '125 г',
    material: 'Фактурная внешняя скорлупа с промасленным краем',
    description: 'Стильная природная оболочка для трав и небольших комнатных растений.',
    careInstructions: ['Не оставлять стоячую воду внутри.', 'Очищать снаружи сухой мягкой щёткой.'],
    ecoImpact: 'Лёгкая альтернатива энергозатратной керамике.',
  },
  'palm-cutlery-duo': {
    name: 'Ложка и вилка из кокосового дерева',
    shortTag: 'Ноль отходов',
    dimensions: 'Длина 19 см',
    weight: '48 г',
    material: 'Древесина зрелой кокосовой пальмы',
    description: 'Удобные приборы с выразительным тёмным узором волокон, бережные к посуде.',
    careInstructions: ['Мыть вручную и сразу вытирать.', 'Периодически смазывать кокосовым маслом.'],
    ecoImpact: 'Изготовлено из вторичной древесины старых пальм.',
  },
  'shell-coaster-stand-kit': {
    name: 'Подставки под чашки и ротанговое кольцо',
    dimensions: 'Подставки 9,5 см (×2) · Кольцо 13 см',
    weight: '140 г',
    material: 'Кокосовая скорлупа и плетёный ротанг',
    description: 'Две подставки под кружки и плетёное кольцо, надёжно удерживающее круглые чаши.',
    careInstructions: ['Протирать влажной тканью.', 'Хранить ротанговую подставку сухой.'],
    ecoImpact: 'Использование обрезков производства — почти без отходов.',
  },
};

export const PRODUCT_TRANSLATIONS_ZH: Record<string, ProductTranslation> = {
  'classic-smooth-bowl': {
    name: '经典抛光椰壳碗',
    shortTag: '热卖',
    dimensions: '直径 14 cm × 高 6.5 cm',
    weight: '115 g',
    capacity: '650 ml',
    material: '100% 再生椰壳，冷压初榨椰子油养护',
    description: '精选成熟老椰壳，内壁手工打磨丝滑，仅用天然椰子油抛光，呈现温润自然光泽。',
    careInstructions: ['使用温水和温和洗洁精手洗。', '擦干存放，切勿浸泡或使用洗碗机。', '每使用15–20次涂抹少许椰子油养护。'],
    ecoImpact: '回收1个成熟椰壳，较陶瓷烧制减少约420克碳排放。',
  },
  'classic-natural-duo': {
    name: '晨光双只椰壳碗套装',
    shortTag: '两只装',
    dimensions: '单只直径 13–14 cm × 高 6 cm',
    weight: '220 g（对）',
    capacity: '每只 600 ml',
    material: '天然再生椰壳，手工修边',
    description: '纹理相配的一对椰壳碗，底部平稳，适合水果捞、酸奶碗或轻食沙拉。',
    careInstructions: ['盛放浆果或姜黄后请及时冲洗。', '勿放入微波炉、烤箱或冷冻室。'],
    ecoImpact: '海滨工坊小批量手工制作，支持本地匠人。',
  },
  'jumbo-soup-bowl': {
    name: '加深大号椰壳汤碗',
    shortTag: '大容量',
    dimensions: '直径 16 cm × 高 9 cm',
    weight: '185 g',
    capacity: '950 ml',
    material: '厚壁大椰壳配天然木质底座',
    description: '容量充裕，适合拉面、咖喱、热汤与蔬菜沙拉，附稳固手工底座。',
    careInstructions: ['滚烫汤汁建议静置1分钟后再盛入。', '手洗后及时擦干。'],
    ecoImpact: '循环利用大号椰壳，不含树脂与塑料。',
  },
  'ramen-shell-vessel': {
    name: '椰壳汤碗与木勺套装',
    shortTag: '人气推荐',
    dimensions: '碗 16 cm · 勺 22 cm',
    weight: '245 g（套）',
    capacity: '900 ml',
    material: '厚实再生椰壳与椰木汤勺',
    description: '深口椰壳碗搭配弧度顺手的椰木长勺，天然深棕木纹每套独一无二。',
    careInstructions: ['碗与木勺分开温水手洗。', '置于干燥通风处保存。'],
    ecoImpact: '100% 天然可降解材料，不砍伐活体椰树。',
  },
  'macrame-hanging-planter': {
    name: '手工麻绳悬挂椰壳花盆',
    shortTag: '绿色家居',
    dimensions: '直径 14 cm · 总长 65 cm',
    weight: '160 g',
    material: '带排水孔原生态椰壳与手工编织黄麻绳',
    description: '透气椰壳壁让多肉和垂吊绿植根系更健康，底部自带排水孔。',
    careInstructions: ['底部铺薄层鹅卵石利水。', '悬挂于室内明亮散射光处。'],
    ecoImpact: '替代塑料花盆与化纤绳，可完全堆肥降解。',
  },
  'tabletop-pot-holder': {
    name: '桌面原木风椰壳套盆',
    dimensions: '直径 12 cm × 高 7.5 cm',
    weight: '125 g',
    material: '保留粗犷外纹与光滑内缘的天然椰壳',
    description: '适合套放小型绿植与香草盆栽，轻松为书桌或窗台增添自然气息。',
    careInstructions: ['避免盆底长期积水。', '外壁可用软毛刷轻拂除尘。'],
    ecoImpact: '替代高能耗陶瓷花盆的轻便自然之选。',
  },
  'palm-cutlery-duo': {
    name: '手工椰木勺叉套装',
    shortTag: '零废弃',
    dimensions: '每支长 19 cm',
    weight: '48 g（套）',
    material: '再生老椰木，植物油哑光抛光',
    description: '手感轻盈平衡，自带深色斑点木纹，不刮伤椰壳碗或陶瓷釉面。',
    careInstructions: ['手洗后立即擦干，切勿久泡。', '干燥时薄涂一层椰子油。'],
    ecoImpact: '取材自淘汰老椰树木材，天然纹理质感出众。',
  },
  'shell-coaster-stand-kit': {
    name: '椰壳杯垫与藤编碗托组合',
    dimensions: '杯垫 9.5 cm (×2) · 碗托 13 cm',
    weight: '140 g（套）',
    material: '椰壳圆盘与手工藤编底座',
    description: '含两只微凹椰壳杯垫与一只稳固藤编碗托，保护木质桌面。',
    careInstructions: ['湿布轻擦杯垫表面水汽。', '藤编底座保持干燥平放。'],
    ecoImpact: '利用制碗余料加工，实现近乎零浪费。',
  },
};

export function getProductTranslation(lang: Language, product: Product): ProductTranslation {
  if (lang === 'vi') return PRODUCT_TRANSLATIONS_VI[product.id] || product;
  if (lang === 'ru') return PRODUCT_TRANSLATIONS_RU[product.id] || product;
  if (lang === 'zh') return PRODUCT_TRANSLATIONS_ZH[product.id] || product;
  return product;
}

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function loadInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'vi' || saved === 'en' || saved === 'ru' || saved === 'zh') return saved;
  } catch {
    // ignore storage errors
  }
  return 'vi';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Language>(() =>
    typeof window === 'undefined' ? 'vi' : loadInitialLanguage()
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
    document.documentElement.lang = lang;
    document.title = TRANSLATIONS[lang].metaTitle;
  }, [lang]);

  const toggleLang = () =>
    setLang((prev) =>
      prev === 'vi' ? 'en' : prev === 'en' ? 'ru' : prev === 'ru' ? 'zh' : 'vi'
    );

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t: TRANSLATIONS[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
