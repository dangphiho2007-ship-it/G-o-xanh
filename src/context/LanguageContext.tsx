import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { BowlSizeId, EngravingFontId, EngravingPosition, ProductCategory } from '../types';

export type Language = 'vi' | 'en';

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
    craft: string;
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
    craft: string;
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
    metaTitle: 'Gáo Xanh — Đồ Thủ Công Từ Gáo Dừa Tự Nhiên',
    nav: {
      shop: 'Cửa hàng',
      customizer: 'Tự thiết kế',
      craft: 'Thủ công',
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
        'Mỗi sản phẩm khởi nguồn từ gáo dừa già sau thu hoạch—được làm sạch, chà nhám mịn và dưỡng bóng bằng dầu dừa nguyên chất. Sở hữu ngay hoặc tự khắc tên theo dấu ấn riêng.',
      ctaPrimary: 'Tự thiết kế chén của bạn',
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
      addToCart: (price) => `Thêm vào giỏ · $${price}`,
      buyNow: 'Mua ngay',
      customizeSimilar: 'Tự thiết kế chén này với ảnh & chữ khắc riêng',
    },
    customizer: {
      eyebrow: 'Xưởng thiết kế cá nhân hóa',
      title: 'Tự Thiết Kế Chén Gáo Dừa Của Bạn',
      subtitle:
        'Chọn đường kính gáo dừa, lồng ảnh nghệ thuật vào lòng chén cong và xem trước nét chữ khắc laser sống động theo thời gian thực.',
      canvasAria: (label, d) => `Bản xem trước chén dừa cỡ ${label} (${d}cm)`,
      dropOverlay: 'Thả ảnh vào đây để lồng trong lòng chén',
      dragHintWithImage: 'Kéo trực tiếp trong lòng chén để căn vị trí · tự động cắt theo viền',
      dragHintEmpty: 'Tải ảnh PNG, JPG hoặc WebP để xem trước trong lòng gáo dừa',
      hideGuide: 'Ẩn đường đo',
      showGuide: 'Hiện đường đo',
      caliperInner: 'bán kính trong',
      step1Title: '1. Kích cỡ & Bán kính tô',
      step2Title: '2. Logo / Ảnh nghệ thuật (trong lòng hoặc bên cạnh)',
      step3Title: '3. Khắc chữ / Tên phía trước tô',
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
      summaryBowlLine: (label, d, r) => `Chén cỡ ${label} (${d} cm / r ${r} cm)`,
      summaryInlayLine: 'Phí lồng ảnh nghệ thuật',
      summaryEngravingLine: 'Phí khắc chữ laser',
      customTotal: 'Tổng giá thiết kế',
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
      craft: 'Quy trình',
      care: 'Bảo quản',
      copyright: '© 2026 Gáo Xanh. Bảo lưu mọi quyền.',
      shippingNote: 'Đóng gói không nhựa · Miễn phí giao hàng cho đơn từ $65',
    },
    cart: {
      titleBag: (count) => `Giỏ hàng (${count})`,
      titleCheckout: 'Thông tin đặt hàng',
      titleConfirmed: 'Đặt hàng thành công',
      closeAria: 'Đóng giỏ hàng',
      freeShippingUnlocked: 'Bạn đã được miễn phí giao hàng xanh',
      freeShippingRemaining: (amt) => `Mua thêm $${amt} để được miễn phí giao hàng`,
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
      emailPlaceholder: 'minhanh@example.com',
      phone: 'Số điện thoại',
      phonePlaceholder: '0901 234 567',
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
      promoHint: 'Mã thử: GAOXANH10 (-10%) · XANH5 (-$5) · FREESHIP',
      promoInvalid: 'Mã giảm giá chưa hợp lệ.',
      promoAppliedPct: (code, pct) => `Đã áp dụng ${code} (giảm ${pct}%)`,
      promoAppliedAmount: (code, amt) => `Đã áp dụng ${code} (giảm $${amt})`,
      promoAppliedShip: (code) => `Đã áp dụng ${code} (miễn phí giao hàng)`,
      promoMinSpend: (amt) => `Mã này áp dụng cho đơn từ $${amt}.`,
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
      inlayMeta: (file) => `Ảnh lồng: ${file}`,
      defaultArtworkName: 'Ảnh tùy chỉnh',
      decreaseQty: 'Giảm số lượng',
      increaseQty: 'Tăng số lượng',
      subtotal: 'Tạm tính',
      ecoShipping: 'Phí giao hàng xanh',
      free: 'Miễn phí',
      total: 'Tổng cộng',
      proceedToCheckout: 'Mua hàng / Đặt hàng',
      back: 'Quay lại',
      confirmOrder: (total) => `Xác nhận đặt hàng · $${total}`,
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
      craft: 'Our Craft',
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
        'Every vessel begins as a discarded orchard coconut shell—cleaned, sanded smooth, and sealed with pure virgin coconut oil. Bring one home or engrave your own.',
      ctaPrimary: 'Customize Your Own Bowl',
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
      addToCart: (price) => `Add to Cart · $${price}`,
      buyNow: 'Buy Now',
      customizeSimilar: 'Customize This Bowl With Your Own Image & Engraving',
    },
    customizer: {
      eyebrow: 'Bespoke Workshop',
      title: 'Customize Your Own Coconut Bowl',
      subtitle:
        'Pick your shell diameter, place a custom image smoothly inside the concave rim, and preview authentic laser-engraved lettering in real time.',
      canvasAria: (label, d) => `Interactive preview of ${label} (${d}cm) coconut bowl`,
      dropOverlay: 'Drop image to place inside bowl',
      dragHintWithImage: 'Drag inside the bowl to reposition · clipped to inner rim',
      dragHintEmpty: 'Upload PNG, JPG, or WebP artwork to preview inside the shell',
      hideGuide: 'Hide caliper guide',
      showGuide: 'Show caliper guide',
      caliperInner: 'inner r',
      step1Title: '1. Bowl Size & Radius',
      step2Title: '2. Logo / Artwork (Inside or Side)',
      step3Title: '3. Front Laser Engraving',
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
      summaryBowlLine: (label, d, r) => `${label} Bowl (${d} cm / r ${r} cm)`,
      summaryInlayLine: 'Interior Image Inlay',
      summaryEngravingLine: 'Laser Text Engraving',
      customTotal: 'Custom Total',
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
      craft: 'Our Craft',
      care: 'Care Guide',
      copyright: '© 2026 Gáo Xanh. All rights reserved.',
      shippingNote: 'Plastic-free packaging · Free shipping on orders over $65',
    },
    cart: {
      titleBag: (count) => `Your Bag (${count})`,
      titleCheckout: 'Order Details',
      titleConfirmed: 'Order Confirmed',
      closeAria: 'Close bag',
      freeShippingUnlocked: 'You unlocked free plastic-free shipping',
      freeShippingRemaining: (amt) => `Add $${amt} more for free shipping`,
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
      emailPlaceholder: 'maya@example.com',
      phone: 'Phone Number',
      phonePlaceholder: '+84 901 234 567',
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
      promoHint: 'Try: GAOXANH10 (-10%) · XANH5 (-$5) · FREESHIP',
      promoInvalid: 'Invalid discount code.',
      promoAppliedPct: (code, pct) => `Applied ${code} (${pct}% off)`,
      promoAppliedAmount: (code, amt) => `Applied ${code} ($${amt} off)`,
      promoAppliedShip: (code) => `Applied ${code} (free shipping)`,
      promoMinSpend: (amt) => `This code requires orders of $${amt}+.`,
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
      inlayMeta: (file) => `Inlay: ${file}`,
      defaultArtworkName: 'Custom artwork',
      decreaseQty: 'Decrease quantity',
      increaseQty: 'Increase quantity',
      subtotal: 'Subtotal',
      ecoShipping: 'Eco Shipping',
      free: 'Free',
      total: 'Total',
      proceedToCheckout: 'Buy Now / Checkout',
      back: 'Back',
      confirmOrder: (total) => `Confirm Order · $${total}`,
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
    if (saved === 'vi' || saved === 'en') return saved;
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

  const toggleLang = () => setLang((prev) => (prev === 'vi' ? 'en' : 'vi'));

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
