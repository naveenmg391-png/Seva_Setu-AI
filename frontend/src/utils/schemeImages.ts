export interface SchemeVisualMeta {
  src: string;
  alt: string;
}

const IMAGE_BY_DOMAIN: Record<string, SchemeVisualMeta> = {
  agriculture: {
    src: "/images/category-agriculture.jpg",
    alt: "Indian farmer inspecting crops in a sunlit green agricultural field",
  },
  education: {
    src: "/images/category-education.jpg",
    alt: "Indian college students studying together with books and laptops",
  },
  healthcare: {
    src: "/images/category-healthcare.jpg",
    alt: "Indian family consulting with a doctor in a bright community clinic",
  },
  housing: {
    src: "/images/category-housing.jpg",
    alt: "Newly built Indian family residential home in a sunny neighborhood",
  },
  employment: {
    src: "/images/category-employment.jpg",
    alt: "Young Indian trainees collaborating in a modern vocational skills workshop",
  },
  women: {
    src: "/images/category-women.jpg",
    alt: "Indian woman micro-entrepreneur working in a sunlit tailoring studio",
  },
  financial: {
    src: "/images/category-financial.jpg",
    alt: "Senior Indian citizens and family reviewing pension and savings documents",
  },
};

export function getSchemeImage(category?: string | null, schemeName?: string | null): SchemeVisualMeta {
  const combined = `${category || ""} ${schemeName || ""}`.toLowerCase();

  if (
    combined.includes("agricult") ||
    combined.includes("kisan") ||
    combined.includes("farmer") ||
    combined.includes("crop") ||
    combined.includes("fasal")
  ) {
    return IMAGE_BY_DOMAIN.agriculture;
  }

  if (
    combined.includes("educat") ||
    combined.includes("scholar") ||
    combined.includes("student") ||
    combined.includes("vidyasiri") ||
    combined.includes("pragati") ||
    combined.includes("nsp") ||
    combined.includes("post-matric") ||
    combined.includes("mahadbt")
  ) {
    return IMAGE_BY_DOMAIN.education;
  }

  if (
    combined.includes("health") ||
    combined.includes("ayushman") ||
    combined.includes("pm-jay") ||
    combined.includes("pmjay") ||
    combined.includes("medical") ||
    combined.includes("hospital") ||
    combined.includes("arogya")
  ) {
    return IMAGE_BY_DOMAIN.healthcare;
  }

  if (
    combined.includes("hous") ||
    combined.includes("awas") ||
    combined.includes("pmay") ||
    combined.includes("shelter") ||
    combined.includes("gruha jyothi")
  ) {
    return IMAGE_BY_DOMAIN.housing;
  }

  if (
    combined.includes("women") ||
    combined.includes("mahila") ||
    combined.includes("ujjwala") ||
    combined.includes("maternity") ||
    combined.includes("pmmvy") ||
    combined.includes("gruha lakshmi") ||
    combined.includes("mudra") ||
    combined.includes("shakti") ||
    combined.includes("beti") ||
    combined.includes("sukanya")
  ) {
    return IMAGE_BY_DOMAIN.women;
  }

  if (
    combined.includes("employ") ||
    combined.includes("skill") ||
    combined.includes("kaushal") ||
    combined.includes("pmkvy") ||
    combined.includes("naps") ||
    combined.includes("apprentice") ||
    combined.includes("pmegp") ||
    combined.includes("yuva nidhi") ||
    combined.includes("certificate")
  ) {
    return IMAGE_BY_DOMAIN.employment;
  }

  if (
    combined.includes("financ") ||
    combined.includes("pension") ||
    combined.includes("social") ||
    combined.includes("atal") ||
    combined.includes("ignoaps") ||
    combined.includes("vayoshri") ||
    combined.includes("senior")
  ) {
    return IMAGE_BY_DOMAIN.financial;
  }

  return IMAGE_BY_DOMAIN.education;
}
