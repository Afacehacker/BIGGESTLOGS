import { Star, ShieldCheck, Quote } from 'lucide-react';

const testimonials = [
    {
        name: "David O.",
        initials: "DO",
        role: "Digital Marketer",
        rating: 5,
        text: "BIGGESTLOGS is a lifesaver! Bought 5 aged Facebook accounts with zero login issues. Instant auto-delivery straight to my order dashboard!",
        date: "2 days ago",
        verified: true
    },
    {
        name: "Sandra K.",
        initials: "SK",
        role: "E-Commerce Agency Lead",
        rating: 5,
        text: "Super fast support and reliable Instagram logs with high follower counts. Funding the wallet was smooth and automated. Highly recommended!",
        date: "1 week ago",
        verified: true
    },
    {
        name: "Emeka P.",
        initials: "EP",
        role: "Crypto Trader & Influencer",
        rating: 5,
        text: "The replacement guarantee is real. One log had an issue and support swapped it within 5 minutes. Best market online right now!",
        date: "3 days ago",
        verified: true
    }
];

const Testimonials = () => {
    return (
        <section className="py-8 sm:py-12 px-2 sm:px-4 max-w-6xl mx-auto">
            <div className="text-center mb-6 sm:mb-10">
                <div className="inline-flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-extrabold text-[11px] sm:text-xs px-3.5 sm:px-4 py-1.5 rounded-full uppercase tracking-wider mb-3 border border-emerald-200 dark:border-emerald-800">
                    <ShieldCheck size={14} /> 100% Verified Feedback
                </div>
                <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                    Trusted By Thousands Of Marketers ⭐️
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-medium max-w-lg mx-auto mt-2">
                    Here's what our daily active buyers have to say about our instant delivery & replacement policy.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
                {testimonials.map((item, idx) => (
                    <div
                        key={idx}
                        className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-sm hover:shadow-xl hover:border-emerald-500/40 transition-all duration-300 flex flex-col justify-between"
                    >
                        <div>
                            <div className="flex items-center justify-between mb-3 sm:mb-4">
                                <div className="flex text-amber-400 gap-1">
                                    {[...Array(item.rating)].map((_, i) => (
                                        <Star key={i} size={15} fill="currentColor" />
                                    ))}
                                </div>
                                <Quote size={22} className="text-emerald-200 dark:text-slate-700" />
                            </div>

                            <p className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm font-medium leading-relaxed mb-5 italic">
                                "{item.text}"
                            </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 border-t border-gray-100 dark:border-slate-800/80 pt-3.5">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-black text-xs flex items-center justify-center shrink-0 border-2 border-emerald-500/20 shadow-sm">
                                    {item.initials}
                                </div>
                                <div className="min-w-0">
                                    <h4 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1 truncate">
                                        {item.name}
                                        {item.verified && (
                                            <span className="text-emerald-600 dark:text-emerald-400 text-xs font-bold shrink-0" title="Verified Buyer">✓</span>
                                        )}
                                    </h4>
                                    <span className="text-[11px] text-slate-500 dark:text-slate-400 font-bold block truncate">{item.role}</span>
                                </div>
                            </div>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold shrink-0">{item.date}</span>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default Testimonials;
