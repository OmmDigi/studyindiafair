"use client";

/* eslint-disable @next/next/no-img-element */
import { useUpcomingEvents } from "@/hooks/api";
import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar, MapPin, ArrowRight, ChevronDown } from "lucide-react";

interface ScheduleItem {
  date?: string;
  location?: string;
}

interface EventImage {
  path?: string;
  alt_text?: string | null;
}

interface UpcomingEventItem {
  id?: number | string;
  name: string;
  slug?: string;
  images?: EventImage[];
  banner_images?: EventImage[];
  schedules?: ScheduleItem[];
}

interface ParsedSchedule {
  city: string;
  venue: string;
  date: string;
  time: string;
}

function parseSchedule(schedule: ScheduleItem): ParsedSchedule {
  const locationStr = (schedule?.location || "").trim();
  const dateStr = (schedule?.date || "").trim();

  let city = "";
  let venue = locationStr;
  let date = dateStr;
  let time = "";

  // 1. Extract Time if present in date string
  const timeRegex = /(?:;\s*|\s*\|\s*|\s*-\s*|\s+)?\bTime\s*:\s*(.*)$/i;
  const timeMatch = date.match(timeRegex);
  if (timeMatch) {
    time = timeMatch[1].trim();
    date = date.replace(timeRegex, "").trim();
  }

  // 2. Extract City from Date prefix if format is "Dates for <City>: <Date>"
  const datePrefixMatch = date.match(/^Dates?(?:\s+for\s+([^:]+))?:\s*(.*)/i);
  if (datePrefixMatch) {
    if (datePrefixMatch[1]) {
      city = datePrefixMatch[1].trim();
    }
    date = datePrefixMatch[2] ? datePrefixMatch[2].trim() : date;
  }

  // 3. Extract City and Venue from Location prefix
  const venueForMatch = venue.match(/^Venue\s+for\s+([^:]+):\s*(.*)/i);
  if (venueForMatch) {
    city = venueForMatch[1].trim();
    venue = venueForMatch[2].trim();
  } else {
    const venuePrefixMatch = venue.match(/^Venue\s*:\s*(.*)/i);
    if (venuePrefixMatch) {
      venue = venuePrefixMatch[1].trim();
    }
  }

  // 4. If city is not found yet, inspect location string
  if (!city && venue) {
    if (venue.includes(",")) {
      const parts = venue
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean);
      const last = parts[parts.length - 1];
      if (
        last.split(/\s+/).length <= 2 &&
        !/hotel|hall|center|centre|room|ground|auditorium|council/i.test(last)
      ) {
        city = last;
        venue = parts.slice(0, -1).join(", ");
      }
    } else {
      const knownCities = [
        "Colombo",
        "Jaffna",
        "Kandy",
        "Galle",
        "Dhaka",
        "Chittagong",
        "Sylhet",
        "Rajshahi",
        "Kathmandu",
        "Birgunj",
        "Biratnagar",
        "Pokhara",
        "Yangon",
        "Mandalay",
        "Naypyidaw",
        "Monrovia",
        "Freetown",
        "Conakry",
        "Dubai",
        "Abu Dhabi",
        "Sharjah",
        "Doha",
        "Riyadh",
        "Jeddah",
        "Manama",
        "Seef",
        "Kuwait City",
        "Muscat",
        "Nairobi",
        "Lagos",
      ];
      for (const kc of knownCities) {
        if (venue.toLowerCase().includes(kc.toLowerCase())) {
          city = kc;
          break;
        }
      }
    }
  }

  if (city) {
    city = city
      .toLowerCase()
      .split(" ")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  }

  const cleanDate = date.replace(/^Dates?\s*:\s*/i, "").trim();
  const cleanVenue = venue.replace(/^Venue\s*:\s*/i, "").trim();
  const cleanTime = (time || "10 am - 5pm").replace(/^Time\s*:\s*/i, "").trim();

  return {
    city,
    venue: cleanVenue || "Venue details coming soon",
    date: cleanDate || "Dates coming soon",
    time: cleanTime,
  };
}

const EventCard = ({ event }: { event: UpcomingEventItem }) => {
  const router = useRouter();
  // Open the first city schedule by default
  const [openIndices, setOpenIndices] = useState<number[]>([0]);

  const toggleSchedule = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
    );
  };

  const validSchedules = (event?.schedules || []).filter(
    (s: ScheduleItem) =>
      s &&
      s.location &&
      s.location.trim() !== "" &&
      s.location.trim() !== "." &&
      s.date &&
      s.date.trim() !== "" &&
      s.date.trim() !== ".",
  );

  const schedulesToRender: ScheduleItem[] =
    validSchedules.length > 0
      ? validSchedules
      : [
          {
            location: "Venue details coming soon",
            date: "Dates to be announced",
          },
        ];

  const imageSrc = event.images?.[0]?.path
    ? `${process.env.NEXT_PUBLIC_UPLOAD_API_BASE_URL || ""}${event.images[0].path}`
    : event.banner_images?.[0]?.path
      ? `${process.env.NEXT_PUBLIC_UPLOAD_API_BASE_URL || ""}${event.banner_images[0].path}`
      : "/images/placeholder.jpg";

  return (
    <div
      onClick={() => router.push(`/upcoming_expo/${event.slug || ""}`)}
      className="min-w-[320px] w-[320px] sm:min-w-[360px] sm:w-[360px] md:min-w-[370px] md:w-[370px] bg-white rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.06)] hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden shrink-0 snap-start flex flex-col relative group cursor-pointer"
    >
      {/* Event Image */}
      <div className="w-full aspect-[16/10] relative overflow-hidden bg-gray-100">
        <img
          src={imageSrc}
          alt={event.images?.[0]?.alt_text || event.name || "Fair Image"}
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
        />
      </div>

      {/* Card Content */}
      <div className="p-5 md:px-4 md:py-2 flex-1 flex flex-col justify-between">
        <div>
          {/* Country / Event Title */}
          <h3 className="text-2xl md:text-[26px] font-black text-secondary uppercase tracking-tight mb-3">
            {event.name}
          </h3>

          {/* Schedules List */}
          <div className="space-y-3">
            {schedulesToRender.map((schedule: ScheduleItem, sIdx: number) => {
              const parsed = parseSchedule(schedule);
              const isOpen = openIndices.includes(sIdx);
              const dateDisplay = parsed.time
                ? parsed.date.endsWith(",")
                  ? parsed.date
                  : `${parsed.date},`
                : parsed.date;

              return (
                <div key={sIdx}>
                  {sIdx > 0 && (
                    <div className="border-t border-slate-200/80 my-3" />
                  )}

                  {parsed.city ? (
                    <div>
                      {/* Collapsible City Header */}
                      <button
                        type="button"
                        onClick={(e) => toggleSchedule(sIdx, e)}
                        className="w-full flex items-center justify-between gap-2 text-left group/city focus:outline-none py-0.5 cursor-pointer"
                        aria-expanded={isOpen}
                      >
                        <h4 className="text-lg md:text-xl font-bold text-tertiary leading-snug group-hover/city:text-orange-600 transition-colors">
                          {parsed.city}
                        </h4>
                        <span className="p-1 rounded-full hover:bg-orange-50 transition-colors text-tertiary">
                          <ChevronDown
                            className={`w-5 h-5 transition-transform duration-300 ease-in-out ${
                              isOpen ? "rotate-180" : "rotate-0"
                            }`}
                          />
                        </span>
                      </button>

                      {/* Smooth Collapsible Details */}
                      <div
                        style={{
                          display: "grid",
                          gridTemplateRows: isOpen ? "1fr" : "0fr",
                          transition:
                            "grid-template-rows 300ms cubic-bezier(0.4, 0, 0.2, 1), opacity 250ms ease-in-out",
                          opacity: isOpen ? 1 : 0,
                        }}
                      >
                        <div className="overflow-hidden">
                          <div className="pt-2 space-y-2 text-sm md:text-[15px] text-secondary leading-snug">
                            {/* Date & Time */}
                            <div className="flex items-start gap-2.5">
                              <Calendar className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                              <div>
                                <p>
                                  <span className="font-bold">Date:</span>{" "}
                                  {dateDisplay}
                                </p>
                                {parsed.time && (
                                  <p className="mt-0.5">
                                    <span className="font-bold">Time:</span>{" "}
                                    {parsed.time}
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Venue */}
                            {parsed.venue && (
                              <div className="flex items-start gap-2.5">
                                <MapPin className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                                <p>
                                  <span className="font-bold">Venue:</span>{" "}
                                  {parsed.venue}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* If no city name, display details directly */
                    <div className="space-y-2 text-sm md:text-[15px] text-secondary leading-snug">
                      <div className="flex items-start gap-2.5">
                        <Calendar className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                        <div>
                          <p>
                            <span className="font-bold">Date:</span>{" "}
                            {dateDisplay}
                          </p>
                          {parsed.time && (
                            <p className="mt-0.5">
                              <span className="font-bold">Time:</span>{" "}
                              {parsed.time}
                            </p>
                          )}
                        </div>
                      </div>

                      {parsed.venue && (
                        <div className="flex items-start gap-2.5">
                          <MapPin className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                          <p>
                            <span className="font-bold">Venue:</span>{" "}
                            {parsed.venue}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Arrow Button */}
        <div className="mt-0 pt-0 flex justify-end">
          <div
            className="w-10 h-10 rounded-full bg-secondary text-white flex items-center justify-center shrink-0 group-hover:bg-tertiary group-hover:scale-105 transition-all duration-300 shadow-md"
            aria-label={`View details for ${event.name}`}
          >
            <ArrowRight className="w-5 h-5" strokeWidth={2.5} />
          </div>
        </div>
      </div>
    </div>
  );
};

const UpcomingEvents = ({ hideHeader = false }: { hideHeader?: boolean }) => {
  const { data: events, isLoading } = useUpcomingEvents();
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = 400;
      scrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const displayEvents: UpcomingEventItem[] = events?.length ? events : [];

  if (isLoading) {
    return (
      <section className="py-12 bg-[#FDF8F3] relative overflow-hidden">
        <div className="container mx-auto px-4 md:max-w-[1400px]">
          {!hideHeader && (
            <div className="h-8 w-64 bg-gray-200 animate-pulse rounded mb-8"></div>
          )}
          <div className="flex gap-6 overflow-hidden">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="min-w-[320px] w-[320px] sm:min-w-[360px] sm:w-[360px] md:min-w-[370px] md:w-[370px] h-[480px] bg-white rounded-2xl animate-pulse shadow-sm"
              ></div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (displayEvents.length === 0) return null;

  return (
    <section className="py-6 md:py-10 bg-[#FDF8F3] relative overflow-hidden border-b border-gray-100">
      <div className="container mx-auto px-4 md:max-w-[1400px]">
        {/* Header Section */}
        {!hideHeader && (
          <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
            <h2 className="text-2xl md:text-3xl font-bold text-secondary tracking-wide uppercase">
              Upcoming Education Fairs
            </h2>

            <div className="flex items-center gap-4">
              <Link
                href="/upcoming_expo"
                className="text-secondary font-medium hover:underline text-sm md:text-base flex items-center gap-1"
              >
                View All Fairs <span aria-hidden="true">&rarr;</span>
              </Link>

              <div className="flex gap-2">
                <button
                  onClick={() => scroll("left")}
                  className="w-9 h-9 md:w-10 md:h-10 rounded-full border border-secondary text-secondary flex items-center justify-center hover:bg-secondary hover:text-white transition-colors cursor-pointer"
                  aria-label="Previous"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                </button>
                <button
                  onClick={() => scroll("right")}
                  className="w-9 h-9 md:w-10 md:h-10 rounded-full border border-secondary text-secondary flex items-center justify-center hover:bg-secondary hover:text-white transition-colors cursor-pointer"
                  aria-label="Next"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Cards Carousel */}
        <div
          ref={scrollRef}
          className="flex overflow-x-auto gap-5 md:gap-6 pb-2 scrollbar-hide snap-x items-stretch"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {displayEvents?.map((event: UpcomingEventItem, idx: number) => (
            <EventCard key={event.id || idx} event={event} />
          ))}
        </div>

        <style>{`
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
        `}</style>
      </div>
    </section>
  );
};

export default UpcomingEvents;
