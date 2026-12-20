"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2 } from "lucide-react";
import Navbar from "@/components/shared/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const contactInfo = [
  {
    label: "Email Us",
    value: "support@bechedaw.com",
    sub: "We typically reply within 24 hours",
    icon: Mail,
  },
  {
    label: "Call Us",
    value: "+880 1700-000000",
    sub: "Saturday – Thursday, 9am – 6pm BST",
    icon: Phone,
  },
  {
    label: "Location",
    value: "Chattogram & Dhaka",
    sub: "Bangladesh",
    icon: MapPin,
  },
  {
    label: "Support Hours",
    value: "9:00 AM – 6:00 PM",
    sub: "Closed on Fridays",
    icon: Clock,
  },
];

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Please fill in your name, email, and message.");
      return;
    }

    setSubmitting(true);
    // Replace with your backend POST /api/contact call if needed
    await new Promise((resolve) => setTimeout(resolve, 600));
    setSubmitting(false);
    setSubmitted(true);
    setForm({ name: "", email: "", subject: "", message: "" });
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />

      <main className="flex-1">
        {/* Header */}
        <section className="border-b border-slate-200 bg-gradient-to-b from-teal-50/70 via-white to-white py-14">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
            <Badge
              variant="outline"
              className="border-teal-200 bg-teal-50 px-3 py-1 text-teal-800"
            >
              Get in Touch
            </Badge>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Contact <span className="text-teal-700">Bechedaw.com</span>
            </h1>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Have a question about seller verification, an order, or reporting a
              listing? Our team is here to help.
            </p>
          </div>
        </section>

        {/* Content Grid */}
        <section className="py-16">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-5 lg:px-8">
            {/* Contact Info */}
            <div className="space-y-4 lg:col-span-2">
              {contactInfo.map(({ label, value, sub, icon: Icon }) => (
                <Card key={label} className="border-slate-200">
                  <CardContent className="flex items-start gap-4 p-5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        {label}
                      </p>
                      <p className="mt-0.5 font-bold text-slate-950">{value}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{sub}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-3"
            >
              <Card className="border-slate-200 shadow-sm">
                <CardContent className="p-6 sm:p-8">
                  {submitted ? (
                    <div className="flex flex-col items-center py-10 text-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-teal-50 text-teal-700">
                        <CheckCircle2 className="h-7 w-7" />
                      </div>
                      <h2 className="mt-4 text-xl font-bold text-slate-950">
                        Message Sent
                      </h2>
                      <p className="mt-2 max-w-sm text-sm text-slate-600">
                        Thanks for reaching out to Bechedaw.com. We will get back
                        to you as soon as possible.
                      </p>
                      <Button
                        className="mt-6 bg-teal-700 text-white hover:bg-teal-800"
                        onClick={() => setSubmitted(false)}
                      >
                        Send Another Message
                      </Button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-5">
                      <div>
                        <h2 className="text-xl font-bold text-slate-950">
                          Send us a message
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                          Fields marked with * are required.
                        </p>
                      </div>

                      {error && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
                          {error}
                        </div>
                      )}

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <label
                            htmlFor="name"
                            className="text-sm font-medium text-slate-700"
                          >
                            Full Name *
                          </label>
                          <Input
                            id="name"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="Your name"
                            className="focus-visible:ring-teal-700"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label
                            htmlFor="email"
                            className="text-sm font-medium text-slate-700"
                          >
                            Email Address *
                          </label>
                          <Input
                            id="email"
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="you@example.com"
                            className="focus-visible:ring-teal-700"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="subject"
                          className="text-sm font-medium text-slate-700"
                        >
                          Subject
                        </label>
                        <Input
                          id="subject"
                          name="subject"
                          value={form.subject}
                          onChange={handleChange}
                          placeholder="Seller verification, order issue, etc."
                          className="focus-visible:ring-teal-700"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="message"
                          className="text-sm font-medium text-slate-700"
                        >
                          Message *
                        </label>
                        <textarea
                          id="message"
                          name="message"
                          rows={5}
                          value={form.message}
                          onChange={handleChange}
                          placeholder="Tell us how we can help..."
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-950 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                        />
                      </div>

                      <Button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-teal-700 text-white hover:bg-teal-800 sm:w-auto"
                      >
                        {submitting ? "Sending..." : "Send Message"}
                        <Send className="ml-2 h-4 w-4" />
                      </Button>
                    </form>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </section>
      </main>

    </div>
  );
}