import React, { createContext, useState, useContext, ReactNode } from 'react';

export type Language = 'en' | 'zh';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    app_title: "Outfit Stylist",
    start_over: "Start Over",
    upload_title: "What should I wear with",
    upload_title_highlight: "these?",
    upload_desc: "Upload up to 3 photos of items (e.g., a shirt, skirt, and shoes). We'll generate complete outfits combining them.",
    step_1_title: "Upload Items",
    step_1_desc: "Up to 3 items",
    step_2_title: "Get 3 Looks",
    step_2_desc: "Casual, Business, Night Out",
    step_3_title: "Refine with AI",
    step_3_desc: "\"Add a jacket\", \"Change shoes\"",
    your_item: "Your Items",
    upload_different: "Start Over",
    generated_styles: "Generated Styles",
    powered_by: "Powered by AI Studio",
    upload_analyzing: "Analyzing your items...",
    upload_cta: "Upload items",
    upload_process: "Our AI stylist is preparing your looks.",
    upload_drag: "Drag & drop photos here, or click to select.",
    upload_alert: "Please upload an image file",
    style_casual: "Casual",
    style_business: "Business",
    style_night_out: "Night Out",
    card_ai_generated: "AI Generated",
    card_designing: "Designing...",
    card_failed: "Failed to generate",
    card_retry: "Try Again",
    card_customize: "Customize",
    card_try_on: "Try On",
    card_zoom: "Zoom Preview",
    card_analyzing: "Analyzing textures and colors...",
    card_refine_hint: "Click 'Customize' to refine this look",
    modal_title: "Customize Look",
    modal_style_label: "Style",
    modal_loading: "Refining your look...",
    modal_undo: "Undo last change",
    modal_instr_title: "AI Stylist Instructions",
    modal_instr_desc: "Tell the stylist how to adjust the outfit. You can ask to change specific items, adjust colors, or change the vibe.",
    modal_try_asking: "TRY ASKING:",
    modal_error: "Failed to apply changes. Please try a different prompt.",
    modal_placeholder: "e.g., 'Make the accessories gold instead of silver'",
    modal_cancel: "Cancel",
    modal_save: "Save Changes",
    modal_no_image: "No image loaded",
    sugg_retro: "Add a retro filter",
    sugg_shoes: "Change shoes to sneakers",
    sugg_color: "Make it more colorful",
    sugg_jacket: "Add a leather jacket",
    sugg_bag: "Remove the bag",
    // Try On Modal
    tryon_title: "Virtual Try On",
    tryon_desc: "See this outfit on a model",
    tryon_select_model: "Model Settings",
    tryon_male: "Male",
    tryon_female: "Female",
    tryon_generate: "Visualize on Model",
    tryon_generating: "Dressing the model...",
    tryon_error: "Could not generate try-on image",
    tryon_result: "Model Look",
    tryon_download: "Download Image",
    tryon_fullscreen: "Fullscreen",
    tryon_close_preview: "Close Preview",
    
    // New Try On Params
    label_gender: "Gender",
    label_country: "Country / Ethnicity",
    label_body: "Body Type",
    label_time: "Time of Day",
    label_scene: "Scene",
    label_custom_scene: "Describe Custom Scene",
    
    country_usa: "USA / Western",
    country_china: "China / East Asian",
    country_japan: "Japan",
    country_korea: "Korea",
    country_india: "India",
    country_africa: "Africa",
    country_latin: "Latin America",
    country_europe: "Northern Europe",
    
    body_slim_tall: "Slim & Tall",
    body_chubby: "Plus Size / Chubby",
    body_short_slim: "Petite & Slim",
    body_short_chubby: "Petite & Curvy",
    body_average: "Average",
    
    time_day: "Daytime",
    time_night: "Night",
    
    scene_outdoor_sports: "Outdoor Sports",
    scene_office: "Office",
    scene_club: "Night Club",
    scene_mall: "Shopping Mall",
    scene_cafe: "Cafe",
    scene_park: "Park",
    scene_school: "School / University",
    scene_urban: "Urban Street",
    scene_custom: "Custom...",
    
    scene_custom_placeholder: "e.g., A luxury yacht at sunset",

    // New Multi-image keys
    btn_start_generating: "Start Recommendation",
    upload_limit_reached: "Max 3 items reached",
    upload_add_more: "Add Another",
    upload_remove: "Remove",
    upload_limit_alert: "You can only upload up to 3 items."
  },
  zh: {
    app_title: "穿搭造型师",
    start_over: "重新开始",
    upload_title: "这些单品",
    upload_title_highlight: "怎么搭？",
    upload_desc: "上传最多 3 张单品照片（如上衣、裙子、鞋子）。我们将为您生成结合这些单品的完整穿搭。",
    step_1_title: "上传单品",
    step_1_desc: "最多 3 件单品",
    step_2_title: "生成 3 套造型",
    step_2_desc: "休闲、商务、晚宴",
    step_3_title: "AI 调整",
    step_3_desc: "“加件外套”、“换双鞋”",
    your_item: "您的单品",
    upload_different: "重新开始",
    generated_styles: "为您生成的造型",
    powered_by: "由AI工作室提供支持",
    upload_analyzing: "正在分析单品...",
    upload_cta: "上传单品",
    upload_process: "AI 造型师正在为您准备造型。",
    upload_drag: "拖放照片到这里，或点击选择。",
    upload_alert: "请上传图片文件",
    style_casual: "休闲",
    style_business: "商务",
    style_night_out: "晚宴",
    card_ai_generated: "AI 生成",
    card_designing: "设计中...",
    card_failed: "生成失败",
    card_retry: "重试",
    card_customize: "自定义",
    card_try_on: "试穿",
    card_zoom: "查看大图",
    card_analyzing: "正在分析材质和颜色...",
    card_refine_hint: "点击“自定义”调整此造型",
    modal_title: "自定义造型",
    modal_style_label: "风格",
    modal_loading: "正在优化造型...",
    modal_undo: "撤销",
    modal_instr_title: "AI 造型师指令",
    modal_instr_desc: "告诉造型师如何调整这套穿搭。您可以要求更换具体单品、调整颜色或改变整体氛围。",
    modal_try_asking: "尝试询问：",
    modal_error: "修改失败，请尝试其他指令。",
    modal_placeholder: "例如：“把配饰换成金色的”",
    modal_cancel: "取消",
    modal_save: "保存更改",
    modal_no_image: "未加载图片",
    sugg_retro: "添加复古滤镜",
    sugg_shoes: "换成运动鞋",
    sugg_color: "色彩丰富一点",
    sugg_jacket: "加一件皮夹克",
    sugg_bag: "去掉包包",
    // Try On Modal
    tryon_title: "虚拟试穿",
    tryon_desc: "在模特身上查看此造型",
    tryon_select_model: "模特设置",
    tryon_male: "男",
    tryon_female: "女",
    tryon_generate: "生成模特效果",
    tryon_generating: "正在为模特换装...",
    tryon_error: "无法生成试穿图片",
    tryon_result: "模特效果",
    tryon_download: "下载图片",
    tryon_fullscreen: "全屏预览",
    tryon_close_preview: "关闭预览",
    
    // New Try On Params
    label_gender: "性别",
    label_country: "国家/人种",
    label_body: "体型",
    label_time: "时间",
    label_scene: "场景",
    label_custom_scene: "描述自定义场景",
    
    country_usa: "欧美",
    country_china: "中国/东亚",
    country_japan: "日本",
    country_korea: "韩国",
    country_india: "印度",
    country_africa: "非洲",
    country_latin: "拉美",
    country_europe: "北欧",
    
    body_slim_tall: "瘦高",
    body_chubby: "微胖/大码",
    body_short_slim: "娇小偏瘦",
    body_short_chubby: "娇小微胖",
    body_average: "普通匀称",
    
    time_day: "白天",
    time_night: "夜晚",
    
    scene_outdoor_sports: "户外运动",
    scene_office: "公司/办公室",
    scene_club: "夜店/Club",
    scene_mall: "商场",
    scene_cafe: "咖啡厅",
    scene_park: "公园",
    scene_school: "学校/校园",
    scene_urban: "城市街头",
    scene_custom: "自定义...",
    
    scene_custom_placeholder: "例如：夕阳下的豪华游艇",

    // New Multi-image keys
    btn_start_generating: "开始搭配推荐",
    upload_limit_reached: "最多上传 3 件",
    upload_add_more: "添加更多",
    upload_remove: "移除",
    upload_limit_alert: "您最多只能上传 3 件单品。"
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('zh');

  const t = (key: string) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};