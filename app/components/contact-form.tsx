'use client';

import { FormEvent, useState } from 'react';
import { useTranslations } from 'next-intl';

export function ContactForm() {
  const t = useTranslations('contactPage.form');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [submittedName, setSubmittedName] = useState('');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('loading');

    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get('name') || '').trim();

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email: formData.get('email'),
          phone: formData.get('phone'),
          message: formData.get('message'),
        }),
      });

      if (!response.ok) {
        setStatus('error');
        return;
      }

      setSubmittedName(name);
      form.reset();
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }

  const fieldClass =
    'flex flex-col gap-2 text-[13px] font-medium text-[#111111]';
  const inputClass =
    'box-border h-[50px] border border-[#C9C9C5] bg-white px-3.5 text-base font-normal text-[#111111] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]';
  const textareaClass =
    'box-border resize-y border border-[#C9C9C5] bg-white px-3.5 py-3 text-base font-normal text-[#111111] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]';

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <h2 className="mb-1 mt-0 font-[family-name:var(--font-inter-tight)] text-2xl font-normal tracking-[-0.4px] text-[#111111]">
        {t('title')}
      </h2>

      <label className={fieldClass}>
        {t('name')}
        <input
          name="name"
          type="text"
          required
          autoComplete="name"
          className={inputClass}
        />
      </label>

      <label className={fieldClass}>
        {t('email')}
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className={inputClass}
        />
      </label>

      <label className={fieldClass}>
        <span>
          {t('phone')}{' '}
          <span className="font-normal text-[#5F5F5F]">({t('phoneOptional')})</span>
        </span>
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          className={inputClass}
        />
      </label>

      <label className={fieldClass}>
        {t('message')}
        <textarea
          name="message"
          required
          rows={6}
          className={textareaClass}
          placeholder={t('messagePlaceholder')}
        />
      </label>

      <button
        type="submit"
        disabled={status === 'loading'}
        className="inline-flex min-h-[52px] items-center self-start bg-[#111111] px-8 text-[15px] font-medium text-white disabled:opacity-50"
      >
        {status === 'loading' ? t('sending') : t('submit')}
      </button>

      {status === 'success' && (
        <p className="m-0 text-sm text-[#5F5F5F]" role="status">
          {t('success', { name: submittedName || '' })}
        </p>
      )}
      {status === 'error' && (
        <p className="m-0 text-sm text-[#111111]" role="alert">
          {t('error')}
        </p>
      )}
    </form>
  );
}
