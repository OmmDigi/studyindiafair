"use client";

import { useUpcomingEvent } from "@/hooks/api";
import { useSubmitEnquiry } from "@/hooks/api/useForms";
import { useParams, useRouter } from "next/navigation";
import React, { useState, useRef, useEffect } from "react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import UpcomingEvents from "@/components/home/UpcomingEvents";
import Counter from "@/components/Counter";
import {
  CalendarDaysIcon,
  MapPinIcon,
  ClockIcon,
  LockClosedIcon,
  ArrowRightIcon,
} from "@heroicons/react/24/outline";
import { ClientSeo } from "@/components/ClientSeo";

// Helper function to determine default country code based on slug
const getCountryCode = (slug: string): string => {
  if (!slug) return "in";
  const s = slug.toLowerCase();
  if (s.includes("sri-lanka") || s.includes("srilanka")) return "lk";
  if (s.includes("bangladesh") || s.includes("dhaka")) return "bd";
  if (s.includes("nepal") || s.includes("kathmandu")) return "np";
  if (s.includes("bhutan")) return "bt";
  if (s.includes("maldives")) return "mv";
  if (s.includes("oman")) return "om";
  if (
    s.includes("uae") ||
    s.includes("dubai") ||
    s.includes("abudhabi") ||
    s.includes("abu-dhabi") ||
    s.includes("sharjah")
  )
    return "ae";
  if (s.includes("kenya")) return "ke";
  if (s.includes("nigeria")) return "ng";
  if (s.includes("qatar") || s.includes("doha")) return "qa";
  if (s.includes("saudi") || s.includes("riyadh") || s.includes("jeddah"))
    return "sa";
  if (s.includes("bahrain")) return "bh";
  if (s.includes("kuwait")) return "kw";
  if (s.includes("tanzania")) return "tz";
  if (s.includes("uganda")) return "ug";
  if (s.includes("malaysia")) return "my";
  if (s.includes("singapore")) return "sg";
  return "in";
};

const splitDateTime = (raw?: string) => {
  const text = (raw || "").trim();
  const idx = text.search(/\btime\s*:/i);
  if (idx < 0) return { date: text, time: "" };
  return {
    date: text.slice(0, idx).replace(/[\s;,|-]+$/, ""),
    time: text.slice(idx).trim(),
  };
};

export default function EventDetailsPage() {
  const { slug } = useParams();
  const { data: event, isLoading } = useUpcomingEvent(slug as string);
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [city, setCity] = useState<string>("");
  const [course, setCourse] = useState<string>("");
  const [venueIndex, setVenueIndex] = useState<string>("");
  const [agreed, setAgreed] = useState<boolean>(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recaptchaContainerRef = useRef<HTMLDivElement>(null);
  const recaptchaWidgetId = useRef<number | null>(null);
  console.log("event", event);

  const venues = (
    (event?.schedules || []) as { date?: string; location?: string }[]
  ).filter((s): s is { date?: string; location: string } =>
    Boolean(s?.location?.trim()),
  );
  const selectedVenueIndex =
    venueIndex !== "" ? venueIndex : venues.length === 1 ? "0" : "";
  const selectedVenue =
    selectedVenueIndex === "" ? undefined : venues[Number(selectedVenueIndex)];

  const siteKey =
    process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ||
    "6LdDkAQuAAAAAFZ-Qugvn6BliDceKuX7PT4cj768";

  useEffect(() => {
    if (typeof window === "undefined" || isLoading || !event) return;

    let checkInterval: NodeJS.Timeout | null = null;

    const renderCaptcha = () => {
      if (
        (window as any).grecaptcha &&
        (window as any).grecaptcha.render &&
        recaptchaContainerRef.current &&
        recaptchaWidgetId.current === null
      ) {
        try {
          // Clear any existing children in case of React re-renders
          if (recaptchaContainerRef.current) {
            recaptchaContainerRef.current.innerHTML = "";
          }
          recaptchaWidgetId.current = (window as any).grecaptcha.render(
            recaptchaContainerRef.current,
            {
              sitekey: siteKey,
              callback: (token: string) => {
                setCaptchaToken(token);
                setErrors((prev) => {
                  const updated = { ...prev };
                  delete updated.captcha;
                  return updated;
                });
              },
              "expired-callback": () => {
                setCaptchaToken(null);
              },
            },
          );
          if (checkInterval) clearInterval(checkInterval);
        } catch (err) {
          console.error("Error rendering reCAPTCHA:", err);
        }
      }
    };

    if (!(window as any).grecaptcha) {
      const existingScript = document.querySelector('script[src*="recaptcha/api.js"]');
      if (!existingScript) {
        const script = document.createElement("script");
        script.src = "https://www.google.com/recaptcha/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.onload = () => {
          (window as any).grecaptcha?.ready(renderCaptcha);
        };
        document.body.appendChild(script);
      } else {
        checkInterval = setInterval(() => {
          if ((window as any).grecaptcha?.render) {
            (window as any).grecaptcha.ready(renderCaptcha);
          }
        }, 300);
      }
    } else {
      (window as any).grecaptcha.ready(renderCaptcha);
    }

    return () => {
      if (checkInterval) clearInterval(checkInterval);
    };
  }, [siteKey, isLoading, event]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    let animationFrameId: number;
    let isHovered = false;
    let isDragging = false;
    let startX: number;
    let scrollLeft: number;

    const handleMouseEnter = () => (isHovered = true);
    const handleMouseLeave = () => {
      isHovered = false;
      isDragging = false;
    };

    const handleMouseDown = (e: MouseEvent) => {
      isDragging = true;
      startX = e.pageX - el.offsetLeft;
      scrollLeft = el.scrollLeft;
    };
    const handleMouseUp = () => {
      isDragging = false;
    };
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      e.preventDefault();
      const x = e.pageX - el.offsetLeft;
      const walk = (x - startX) * 2;
      el.scrollLeft = scrollLeft - walk;
    };

    el.addEventListener("mouseenter", handleMouseEnter);
    el.addEventListener("mouseleave", handleMouseLeave);
    el.addEventListener("mousedown", handleMouseDown);
    el.addEventListener("mouseup", handleMouseUp);
    el.addEventListener("mousemove", handleMouseMove);

    const scroll = () => {
      if (!isHovered && !isDragging) {
        el.scrollLeft += 1;
        if (el.scrollLeft >= el.scrollWidth / 2) {
          el.scrollLeft = 0;
        }
      }
      animationFrameId = requestAnimationFrame(scroll);
    };

    animationFrameId = requestAnimationFrame(scroll);

    return () => {
      cancelAnimationFrame(animationFrameId);
      el.removeEventListener("mouseenter", handleMouseEnter);
      el.removeEventListener("mouseleave", handleMouseLeave);
      el.removeEventListener("mousedown", handleMouseDown);
      el.removeEventListener("mouseup", handleMouseUp);
      el.removeEventListener("mousemove", handleMouseMove);
    };
  }, [isLoading]);

  const { mutate: submitEnquiry, isPending: isSubmitting } = useSubmitEnquiry(
    slug as string,
    {
      onSuccess: () => {
        if (formRef.current) formRef.current.reset();
        setName("");
        setEmail("");
        setPhone("");
        setCity("");
        setCourse("");
        setVenueIndex("");
        setAgreed(false);
        setCaptchaToken(null);
        setErrors({});
        if (recaptchaWidgetId.current !== null && (window as any).grecaptcha) {
          (window as any).grecaptcha.reset(recaptchaWidgetId.current);
        }
        router.push("/thank-you");
      },
      onError: (error: any) => {
        console.error(error);
        alert("Failed to submit. Please try again.");
      },
    },
  );

  const validateFields = () => {
    const newErrors: { [key: string]: string } = {};

    if (!name.trim()) {
      newErrors.name = "Full Name is required";
    }

    if (!email.trim()) {
      newErrors.email = "Email Address is required";
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        newErrors.email = "Please enter a valid email address";
      }
    }

    if (!phone.trim() || phone.trim().length < 6) {
      newErrors.phone = "Valid Mobile Number is required";
    }

    if (!city.trim()) {
      newErrors.city = "City is required";
    }

    if (!course.trim()) {
      newErrors.course = "Please select a course of interest";
    }

    if (venues.length > 0 && !selectedVenue) {
      newErrors.venue = "Please select a venue";
    }

    return newErrors;
  };

  const handleAgreeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const isChecked = e.target.checked;

    if (isChecked) {
      // Validate all required input fields before allowing checkbox check
      const currentErrors = validateFields();
      if (Object.keys(currentErrors).length > 0) {
        setErrors(currentErrors);
        setAgreed(false);
        return;
      }
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated.agree;
        return updated;
      });
      setAgreed(true);
    } else {
      setAgreed(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const fieldErrors = validateFields();

    if (!agreed) {
      fieldErrors.agree = "Please check the agreement box before submitting.";
    }

    if (!captchaToken) {
      fieldErrors.captcha = "Please verify that you are not a robot.";
    }

    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }

    const data = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      city: city.trim(),
      course: course.trim(),
      ...(selectedVenue && {
        venue: selectedVenue.location.trim(),
        ...splitDateTime(selectedVenue.date),
      }),
      agree: agreed,
      recaptchaToken: captchaToken,
    };
    submitEnquiry(data);
  };

  const apiLogos = event?.university_logos || [];
  const logos =
    apiLogos.length > 0
      ? apiLogos
      : Array(12).fill({ path: "/images/common/Study-in-India-fair-logo.png" });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-[#003B7A] border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-[#003B7A] font-medium">Loading Event Details...</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-2xl text-gray-600">Event not found.</p>
      </div>
    );
  }

  // Extract and combine all schedules if there are multiple
  const scheduleList = (
    (event.schedules || []) as { date?: string; location?: string }[]
  ).filter((s) => s?.date?.trim() || s?.location?.trim());
  const bannerSchedules =
    scheduleList.length > 0
      ? scheduleList
      : [{ date: "TBD", location: "Venue TBD" }];
  const desktopBannerImage = event.banner_images?.[0]?.path
    ? `${process.env.NEXT_PUBLIC_UPLOAD_API_BASE_URL || ""}${event.banner_images[0].path}`
    : event.images?.[0]?.path
      ? `${process.env.NEXT_PUBLIC_UPLOAD_API_BASE_URL || ""}${event.images[0].path}`
      : "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=2000";

  const mobileHeroImage = event.images?.[0]?.path
    ? `${process.env.NEXT_PUBLIC_UPLOAD_API_BASE_URL || ""}${event.images[0].path}`
    : desktopBannerImage;

  return (
    <div className="min-h-screen bg-white font-sans text-gray-800">
      <ClientSeo slug={slug} />
      {/* Hero Banner Section */}
      <div className="relative w-full min-h-[400px] md:min-h-[450px] flex flex-col">
        {/* Background Image: Mobile uses event.images, Desktop (md+) uses event.banner_images */}
        <div
          className="md:hidden absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('${mobileHeroImage}')` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-white/70 via-white/80 to-transparent w-full">
            {" "}
          </div>
        </div>

        <div
          className="hidden md:block absolute inset-0 bg-cover bg-right"
          style={{ backgroundImage: `url('${desktopBannerImage}')` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r md:from-white md:via-white/70 md:to-transparent w-full md:w-4/5">
            {" "}
          </div>
        </div>

        {/* Banner Content */}
        <div className="container mx-auto px-4 lg:px-8 max-w-7xl flex-1 pb-6 flex flex-col justify-start md:justify-center relative z-10">
          <div className="max-w-3xl mt-4">
            {/* <p className="text-sm md:text-base font-semibold tracking-wider uppercase text-gray-700 mb-1">
              STUDY IN INDIA EDUCATION FAIR
            </p> */}
            <h1 className="text-6xl md:text-[5.5rem] leading-none   font-bold mb-5 uppercase text-[#002B5B]">
              {event.name}
            </h1>
            {/* <p className="text-lg md:text-xl font-medium tracking-wide uppercase text-[#004B87] mb-10">
              DISCOVER YOUR HIGHER EDUCATION OPPORTUNITIES IN INDIA
            </p> */}

            {/* Schedule Info (Inline) */}
            <div
              className={`grid gap-2 md:gap-3 ${
                bannerSchedules.length > 1 ? "md:grid-cols-2" : "max-w-md"
              }`}
            >
              {bannerSchedules.map((s, i) => {
                const location = (s.location || "").trim();
                const { date, time } = splitDateTime(s.date);
                return (
                  <div
                    key={i}
                    className="rounded-md border border-white/70 border-l-4 border-l-[#f96d2b] bg-white/80 backdrop-blur-sm shadow-sm px-3 py-2 space-y-1 text-xs md:text-sm text-gray-700"
                  >
                    {location && (
                      <div className="flex items-start gap-2">
                        <MapPinIcon className="w-4 h-4 shrink-0 mt-0.5 text-[#f96d2b]" />
                        <span className="font-bold text-[#002B5B]">
                          {location}
                        </span>
                      </div>
                    )}
                    {date && (
                      <div className="flex items-start gap-2">
                        <CalendarDaysIcon className="w-4 h-4 shrink-0 mt-0.5 text-[#f96d2b]" />
                        <span className="font-semibold text-[#002B5B]">
                          {date}
                        </span>
                      </div>
                    )}
                    {time && (
                      <div className="flex items-start gap-2">
                        <ClockIcon className="w-4 h-4 shrink-0 mt-0.5 text-[#f96d2b]" />
                        <span>{time}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="container mx-auto px-4 lg:px-8 max-w-7xl mt-10 flex flex-col lg:flex-row gap-10">
        {/* Left Column - Registration Form */}
        <div className="lg:w-[35%] shrink-0">
          <div
            className="rounded-xl p-5 md:p-6 shadow-md border border-blue-100/60 relative overflow-hidden bg-white"
            style={{
              backgroundImage: "url('/images/upcoming/bookingbg.jpeg')",
              backgroundSize: "100% 100%",
              backgroundPosition: "center bottom",
              backgroundRepeat: "no-repeat",
            }}
          >
            <h2 className="text-xl font-bold text-[#003B7A] mb-4">
              Visitor Registration
            </h2>

            <form
              ref={formRef}
              onSubmit={handleSubmit}
              noValidate
              className="space-y-3"
            >
              <div>
                <input
                  type="text"
                  name="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) {
                      setErrors((prev) => {
                        const updated = { ...prev };
                        delete updated.name;
                        return updated;
                      });
                    }
                  }}
                  placeholder="Full Name*"
                  className={`w-full bg-white border ${
                    errors.name
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                      : "border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                  } rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1`}
                />
                {errors.name && (
                  <p className="text-red-500 text-xs mt-1 font-medium">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <input
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) {
                      setErrors((prev) => {
                        const updated = { ...prev };
                        delete updated.email;
                        return updated;
                      });
                    }
                  }}
                  placeholder="Email Address*"
                  className={`w-full bg-white border ${
                    errors.email
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                      : "border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                  } rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1`}
                />
                {errors.email && (
                  <p className="text-red-500 text-xs mt-1 font-medium">
                    {errors.email}
                  </p>
                )}
              </div>

              <div className="react-phone-wrapper w-full bg-white">
                <style jsx global>{`
                  .react-phone-wrapper .react-tel-input .form-control {
                    width: 100%;
                    height: 40px;
                    border-radius: 0.375rem;
                    border: 1px solid ${errors.phone ? "#ef4444" : "#e5e7eb"};
                    font-size: 0.875rem;
                  }
                  .react-phone-wrapper .react-tel-input .form-control:focus {
                    border-color: ${errors.phone ? "#ef4444" : "#3b82f6"};
                    box-shadow: 0 0 0 1px
                      ${errors.phone ? "#ef4444" : "#3b82f6"};
                  }
                `}</style>
                <PhoneInput
                  country={getCountryCode(slug as string)}
                  value={phone}
                  onChange={(val) => {
                    setPhone(val);
                    if (errors.phone) {
                      setErrors((prev) => {
                        const updated = { ...prev };
                        delete updated.phone;
                        return updated;
                      });
                    }
                  }}
                  inputProps={{
                    name: "phone",
                    placeholder: "Mobile Number*",
                  }}
                />
                {errors.phone && (
                  <p className="text-red-500 text-xs mt-1 font-medium">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="w-full sm:w-1/2">
                  <input
                    type="text"
                    name="city"
                    value={city}
                    onChange={(e) => {
                      setCity(e.target.value);
                      if (errors.city) {
                        setErrors((prev) => {
                          const updated = { ...prev };
                          delete updated.city;
                          return updated;
                        });
                      }
                    }}
                    placeholder="Your City*"
                    className={`w-full bg-white border ${
                      errors.city
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                        : "border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                    } rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1`}
                  />
                  {errors.city && (
                    <p className="text-red-500 text-xs mt-1 font-medium">
                      {errors.city}
                    </p>
                  )}
                </div>

                <div className="w-full sm:w-1/2">
                  <select
                    name="course"
                    value={course}
                    onChange={(e) => {
                      setCourse(e.target.value);
                      if (errors.course) {
                        setErrors((prev) => {
                          const updated = { ...prev };
                          delete updated.course;
                          return updated;
                        });
                      }
                    }}
                    className={`w-full bg-white border ${
                      errors.course
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                        : "border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                    } rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                      course ? "text-gray-900" : "text-gray-500"
                    }`}
                  >
                    <option value="" disabled>
                      Course of Interest*
                    </option>
                    <option value="ug">Undergraduate</option>
                    <option value="pg">Postgraduate</option>
                    <option value="ot">Others</option>
                  </select>
                  {errors.course && (
                    <p className="text-red-500 text-xs mt-1 font-medium">
                      {errors.course}
                    </p>
                  )}
                </div>
              </div>

              {venues.length > 0 && (
                <div>
                  <select
                    name="venue"
                    value={selectedVenueIndex}
                    onChange={(e) => {
                      setVenueIndex(e.target.value);
                      if (errors.venue) {
                        setErrors((prev) => {
                          const updated = { ...prev };
                          delete updated.venue;
                          return updated;
                        });
                      }
                    }}
                    className={`w-full bg-white border ${
                      errors.venue
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                        : "border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                    } rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                      selectedVenue ? "text-gray-900" : "text-gray-500"
                    }`}
                  >
                    <option value="" disabled>
                      Select Venue*
                    </option>
                    {venues.map((v, i) => (
                      <option key={i} value={String(i)}>
                        {v.location}
                      </option>
                    ))}
                  </select>
                  {errors.venue && (
                    <p className="text-red-500 text-xs mt-1 font-medium">
                      {errors.venue}
                    </p>
                  )}
                </div>
              )}

              <div>
                <div className="flex items-start gap-2 pt-1 text-xs text-gray-700">
                  <input
                    type="checkbox"
                    id="agree-notifications"
                    checked={agreed}
                    onChange={handleAgreeChange}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300 text-orange-600 focus:ring-orange-500 cursor-pointer"
                  />
                  <label
                    htmlFor="agree-notifications"
                    className="cursor-pointer select-none leading-snug"
                  >
                    I agree to receive notifications from Studyindiafair through
                    call, email, SMS &amp; WhatsApp.
                  </label>
                </div>
                {errors.agree && (
                  <p className="text-red-500 text-xs mt-1 font-medium pl-6">
                    {errors.agree}
                  </p>
                )}
              </div>

              {/* Google reCAPTCHA v2 Checkbox */}
              <div>
                <div className="pt-2 flex justify-center sm:justify-start overflow-hidden">
                  <div
                    ref={recaptchaContainerRef}
                    className="min-h-[78px] flex items-center"
                  ></div>
                </div>
                {errors.captcha && (
                  <p className="text-red-500 text-xs mt-1 font-medium">
                    {errors.captcha}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#f96d2b] hover:bg-[#e05b1c] text-white font-bold py-2.5 px-4 rounded-md transition-colors flex items-center justify-center gap-2 mt-1 text-sm disabled:opacity-70 shadow-sm"
              >
                {isSubmitting ? "Submitting..." : "Register Now"}
                <ArrowRightIcon className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-4 flex items-start gap-2 text-xs text-[#003B7A]">
              <LockClosedIcon className="w-4 h-4 shrink-0 mt-0.5" />
              <p>
                <strong>Your information is safe with us.</strong>
                <br />
                <span className="opacity-80">
                  Your information will only be used to update you on fair
                  related details.
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Right Column - Content */}
        <div className="lg:w-[65%] space-y-12">
          {/* Universities You Will Meet */}
          <section>
            <h2 className="text-3xl font-bold text-[#003B7A] mb-3">
              Universities You Will Meet
            </h2>
            <p className="text-gray-600 mb-6">
              Meet top Indian universities and institutions offering a wide
              range of undergraduate and postgraduate programs.
            </p>

            <div className="w-full relative overflow-hidden mb-4">
              <div
                ref={scrollRef}
                className="flex overflow-x-auto scrollbar-hide cursor-grab active:cursor-grabbing select-none"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                <div className="grid grid-rows-1 md:grid-rows-2 grid-flow-col gap-4 w-max py-2">
                  {[...logos, ...logos, ...logos, ...logos].map(
                    (logoItem: any, index: number) => {
                      const imageSrc =
                        logoItem.path && !logoItem.path.startsWith("/images")
                          ? `${process.env.NEXT_PUBLIC_UPLOAD_API_BASE_URL || ""}${logoItem.path}`
                          : logoItem.path;

                      return (
                        <div
                          key={index}
                          className="w-36 md:w-44 h-20 md:h-24 flex-shrink-0 bg-white border border-gray-200 rounded-md p-3 md:p-4 flex items-center justify-center shadow-sm hover:shadow-md transition-shadow"
                        >
                          <img
                            src={imageSrc}
                            alt={logoItem.alt_text || `University ${index + 1}`}
                            className="max-h-full max-w-full object-contain pointer-events-none"
                            draggable="false"
                          />
                        </div>
                      );
                    },
                  )}
                </div>
              </div>
              <style>{`
                .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }
              `}</style>
            </div>
          </section>
        </div>
      </div>

      {/* Why Should You Attend */}
      <section className="w-full py-12 bg-tertiary">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <div className="w-12 h-1 bg-[#f15a24] mx-auto mb-4"></div>
            <h2 className="text-3xl md:text-4xl font-bold text-[#003399]">
              Why you should attend?
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-12">
            {/* Item 1 */}
            <div className="flex flex-col items-center text-center px-4 lg:border-r border-gray-200">
              <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center mb-4 transition-transform hover:scale-110">
                <img
                  src="/images/upcoming/education.gif"
                  alt="Meet top Indian Universities"
                  className="w-12 h-12 object-contain"
                />
              </div>
              <p className="font-medium text-[#003399] text-sm md:text-base leading-snug">
                Meet top Indian
                <br />
                Universities
                <br />
                under one roof
              </p>
            </div>

            {/* Item 2 */}
            <div className="flex flex-col items-center text-center px-4 lg:border-r border-gray-200">
              <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center mb-4 transition-transform hover:scale-110">
                <img
                  src="/images/upcoming/classroom-lesson.gif"
                  alt="Explore 300+ UG & PG programs"
                  className="w-12 h-12 object-contain"
                />
              </div>
              <p className="font-medium text-[#003399] text-sm md:text-base leading-snug">
                Explore 300+
                <br />
                UG & PG programs
              </p>
            </div>

            {/* Item 3 */}
            <div className="flex flex-col items-center text-center px-4 lg:border-r border-gray-200">
              <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center mb-4 transition-transform hover:scale-110">
                <img
                  src="/images/upcoming/donation.gif"
                  alt="Avail scholarships"
                  className="w-12 h-12 object-contain"
                />
              </div>
              <p className="font-medium text-[#003399] text-sm md:text-base leading-snug">
                Avail up to
                <br />
                100% merit-based
                <br />
                scholarships
              </p>
            </div>

            {/* Item 4 */}
            <div className="flex flex-col items-center text-center px-4">
              <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center mb-4 transition-transform hover:scale-110">
                <img
                  src="/images/upcoming/mentorship.gif"
                  alt="Get counselling"
                  className="w-12 h-12 object-contain"
                />
              </div>
              <p className="font-medium text-[#003399] text-sm md:text-base leading-snug">
                Get one-to-one
                <br />
                counselling from
                <br />
                admission experts
              </p>
            </div>

            {/* Item 5 */}
            <div className="flex flex-col items-center text-center px-4 lg:border-r border-gray-200 mt-4 lg:mt-0">
              <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center mb-4 transition-transform hover:scale-110">
                <img
                  src="/images/upcoming/id.gif"
                  alt="Admission guidance"
                  className="w-12 h-12 object-contain"
                />
              </div>
              <p className="font-medium text-[#003399] text-sm md:text-base leading-snug">
                On-spot
                <br />
                admission guidance
              </p>
            </div>

            {/* Item 6 */}
            <div className="flex flex-col items-center text-center px-4 lg:border-r border-gray-200 mt-4 lg:mt-0">
              <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center mb-4 transition-transform hover:scale-110">
                <img
                  src="/images/upcoming/graduation-hat-diploma.gif"
                  alt="Interact with faculty & admission directors"
                  className="w-12 h-12 object-contain"
                />
              </div>
              <p className="font-medium text-[#003399] text-sm md:text-base leading-snug">
                Interact with
                <br />
                faculty &<br />
                admission directors
              </p>
            </div>

            {/* Item 7 */}
            <div className="flex flex-col items-center text-center px-4 lg:border-r border-gray-200 mt-4 lg:mt-0">
              <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center mb-4 transition-transform hover:scale-110">
                <img
                  src="/images/upcoming/artificial-intelligence.gif"
                  alt="Learn about new-age programs"
                  className="w-12 h-12 object-contain"
                />
              </div>
              <p className="font-medium text-[#003399] text-sm md:text-base leading-snug">
                Learn about new-age
                <br />
                and future-ready
                <br />
                programs
              </p>
            </div>

            {/* Item 8 */}
            <div className="flex flex-col items-center text-center px-4 mt-4 lg:mt-0">
              <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center mb-4 transition-transform hover:scale-110">
                <img
                  src="/images/upcoming/decision-making.gif"
                  alt="Make an informed decision"
                  className="w-12 h-12 object-contain"
                />
              </div>
              <p className="font-medium text-[#003399] text-sm md:text-base leading-snug">
                Make an informed
                <br />
                decision for
                <br />
                your future
              </p>
            </div>
          </div>
        </div>
      </section>

      {event?.past_edition?.is_active &&
        event.past_edition.cards &&
        event.past_edition.cards.length > 0 && (
          <div className="container mx-auto px-0 lg:px-8 max-w-7xl mt-12">
            <section className="bg-[#fef9f4] rounded-sm p-6 md:p-10 border border-[#f5eadb]">
              <h2 className="text-4xl font-bold text-[#002B5B] mb-3">
                {event.past_edition.heading || "Past Edition at a Glance"}
              </h2>
              {event.past_edition.description?.blocks &&
              event.past_edition.description.blocks.length > 0 ? (
                <div
                  className="text-gray-700 mb-8 max-w-4xl text-[15px]"
                  dangerouslySetInnerHTML={{
                    __html: event.past_edition.description.blocks
                      .map((b: any) => b.data.text)
                      .join("<br />"),
                  }}
                />
              ) : (
                <p className="text-gray-700 mb-8 max-w-4xl text-[15px]">
                  Our previous editions have created meaningful opportunities
                  for Indian institutions to connect with aspiring students.
                </p>
              )}

              <div className="flex flex-col md:flex-row gap-6">
                {event?.past_edition?.cards?.map((card: any, index: number) => (
                  <div
                    key={index}
                    className="flex-1 rounded-xl p-6 relative overflow-hidden border shadow-sm"
                    style={{
                      backgroundColor: card.bg_color || "#fef1e5",
                      borderColor: "rgba(0,0,0,0.05)",
                    }}
                  >
                    {card.bg_image_path && (
                      <div
                        className="absolute right-0 top-0 bottom-0 w-2/3 opacity-30 pointer-events-none mix-blend-multiply"
                        style={{
                          backgroundImage: `url('${process.env.NEXT_PUBLIC_UPLOAD_API_BASE_URL || ""}${card.bg_image_path}')`,
                          backgroundSize: "cover",
                          backgroundPosition: "right",
                          maskImage:
                            "linear-gradient(to right, transparent, black 60%)",
                          WebkitMaskImage:
                            "linear-gradient(to right, transparent, black 60%)",
                        }}
                      ></div>
                    )}
                    <div className="relative z-10 flex flex-col sm:flex-row items-start gap-6">
                      <div className="bg-white rounded-full p-4 shrink-0 shadow-sm mt-1 flex items-center justify-center w-20 h-20">
                        {card.icon_path ? (
                          <img
                            src={`${process.env.NEXT_PUBLIC_UPLOAD_API_BASE_URL || ""}${card.icon_path}`}
                            alt="Icon"
                            className="max-w-full max-h-full object-contain"
                          />
                        ) : (
                          <svg
                            className="w-10 h-10 text-[#f96d2b]"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path d="M4 10v7h3v-7H4zm6 0v7h3v-7h-3zM2 22h19v-3H2v3zm14-12v7h3v-7h-3zm-4.5-9L2 6v2h19V6l-9.5-5z" />
                          </svg>
                        )}
                      </div>
                      <div>
                        <div className="text-[3.5rem] font-bold text-[#002B5B] leading-none mb-2">
                          {(() => {
                            const val = String(card.value || "");
                            const match = val.match(
                              /^([^0-9.-]*)([\d.,]+)(.*)$/,
                            );
                            if (match) {
                              const num = parseFloat(
                                match[2].replace(/,/g, ""),
                              );
                              if (!isNaN(num)) {
                                return (
                                  <Counter
                                    end={num}
                                    prefix={match[1]}
                                    suffix={match[3]}
                                  />
                                );
                              }
                            }
                            return card.value;
                          })()}
                        </div>
                        <div className="text-lg font-bold text-[#002B5B] leading-tight mb-3 pr-4">
                          {card.title}
                        </div>
                        <p className="text-sm text-gray-700 leading-relaxed font-medium">
                          {card.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

      {/* Upcoming Events Section */}
      {/* <UpcomingEvents /> */}
    </div>
  );
}
