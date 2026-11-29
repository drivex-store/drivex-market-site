'use client';

/*
 * Variable Mapping: e -> source, o -> eyebrow, c -> buttonLabel, u -> buttonSize,
 * h -> inputSize, x -> emailPlaceholder, p -> idPrefix, g -> className, b -> wantedComponent,
 * v -> onSuccess, C -> compact, y -> buttonFullWidth, w -> consent, j -> consentCopy,
 * k -> askName, N -> successPanel, L -> fieldStyle, H -> fieldLabel, E -> confirmToast,
 * _ -> centered, R -> email, V -> acceptedPolicy, M -> submitting, O -> subscribed,
 * F -> errors, z -> subscribedEmail, T -> firstName, q -> savingProfile, I -> profileDone,
 * D -> emailRef, B -> policyRef, J -> formRef, G -> websiteRef, K -> trackedView,
 * Q -> trackedStart, ee -> analyticsContext, er -> handleSignup, et -> handleProfile,
 * en -> skipProfile, ea -> prefix, el -> firstNameId, es -> emailId, eo -> policyId,
 * ei -> emailErrorId, ec -> policyErrorId, eu -> boxed, ed -> inputSizeClass,
 * ef -> inputClass, em -> emailBorderClass
 */
import { useEffect, useRef, useState } from 'react';
import Button from '@/components/ui/Button'; // NOTE: module id: 687989
import { logger } from '@/lib/utils/logger'; // NOTE: module id: 943348
// UNRESOLVED: The bundle references just this export's success/error methods, so the toast source path is inferred.
import { toast } from 'sonner'; // NOTE: module id: 846696
import { starterPackSources } from '@/lib/config/newsletter.config'; // NOTE: module id: 42242
import { dismissStarterPrompt } from '@/lib/newsletter/starterPrompt'; // NOTE: module id: 927627
import { validateNewsletterSignup } from '@/lib/newsletter/validateNewsletterSignup'; // NOTE: module id: 42242
import NavLink from '@/components/navigations/NavLink'; // NOTE: module id: 520237
import NewsletterConfirmation from '@/layout/newsletter/NewsletterConfirmation'; // NOTE: module id: 987025

// NOTE: module id: 42242
export { NewsletterEyebrow } from '@/layout/newsletter/NewsletterEyebrow'; // NOTE: module id: 42242

// NOTE: module id: 42242
export default function NewsletterSignup({
  source = 'footer',
  eyebrow,
  buttonLabel = 'Join',
  buttonSize = 'sm',
  inputSize = 'sm',
  emailPlaceholder = 'you@studio.com',
  idPrefix,
  className = '',
  wantedComponent,
  onSuccess,
  compact = false,
  buttonFullWidth = false,
  consent = 'checkbox',
  consentCopy = null,
  askName = true,
  successPanel = null,
  fieldStyle = 'underline',
  fieldLabel = 'Your email address',
  confirmToast = null,
  centered = false,
}) {
  const [email, setEmail] = useState('');
  const [acceptedPolicy, setAcceptedPolicy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [errors, setErrors] = useState({});
  const [subscribedEmail, setSubscribedEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileDone, setProfileDone] = useState(false);
  const emailRef = useRef(null);
  const policyRef = useRef(null);
  const formRef = useRef(null);
  const websiteRef = useRef(null);
  const trackedView = useRef(false);
  const trackedStart = useRef(false);
  const analyticsContext = () => ({ source: source || 'unknown', page_url: window.location.href });

  useEffect(() => {
    const form = formRef.current;
    if (!form || trackedView.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && !trackedView.current) {
          trackedView.current = true;
          logger.track('newsletter_form_viewed', analyticsContext());
          observer.disconnect();
        }
      }
    }, { threshold: 0.4 });
    observer.observe(form);
    return () => observer.disconnect();
  }, [source]);

  const handleSignup = async (event) => {
    event.preventDefault();
    if (submitting || subscribed) return;
    const validationErrors = validateNewsletterSignup({ email, acceptedPolicy, consent });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      logger.track('newsletter_form_validation_failed', { ...analyticsContext(), errors: Object.keys(validationErrors) });
      if (validationErrors.email) emailRef.current?.focus();
      else if (validationErrors.policy) policyRef.current?.focus();
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          source,
          wantedComponent: wantedComponent || undefined,
          website: websiteRef.current?.value || undefined,
          metadata: {
            page_url: window.location.href,
            referrer: (typeof document !== 'undefined' && document.referrer) || null,
          },
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw Error(result.error || 'Could not subscribe');
      logger.track('newsletter_subscribed', { source: source || 'unknown', page_url: window.location.href });
      toast.success(result.alreadyActive && result.message
        ? result.message
        : confirmToast || (starterPackSources.has(source)
          ? 'Almost there. Open the email from julian@annnimate.com and confirm. Your Starter Pack lands right after.'
          : 'Almost there. Open the email from julian@annnimate.com and click confirm.'));
      dismissStarterPrompt();
      onSuccess?.(email.trim(), result);
      setSubscribedEmail(email.trim());
      if (askName) logger.track('newsletter_profile_shown', analyticsContext());
      else setProfileDone(true);
      setSubscribed(true);
      setEmail('');
    } catch (error) {
      toast.error(error.message || 'Something went wrong. Try again?');
    } finally {
      setSubmitting(false);
    }
  };

  const handleProfile = async (event) => {
    event.preventDefault();
    if (savingProfile) return;
    const name = firstName.trim();
    if (!name) {
      skipProfile();
      return;
    }
    setSavingProfile(true);
    try {
      await fetch('/api/newsletter/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: subscribedEmail, firstName: name }),
      });
      logger.track('newsletter_profile_completed', analyticsContext());
    } catch {} finally {
      setSavingProfile(false);
      setProfileDone(true);
    }
  };

  const skipProfile = () => {
    if (!savingProfile) {
      logger.track('newsletter_profile_skipped', analyticsContext());
      setProfileDone(true);
    }
  };

  const prefix = idPrefix || source;
  const firstNameId = `${prefix}-newsletter-firstname`;
  const emailId = `${prefix}-newsletter-email`;
  const policyId = `${prefix}-newsletter-policy`;
  const emailErrorId = `${emailId}-error`;
  const policyErrorId = `${policyId}-error`;
  const boxed = fieldStyle === 'boxed';
  const inputSizeClass = inputSize === 'lg'
    ? boxed ? 'text-body-lg py-14' : 'text-body-lg pt-10 pb-20'
    : boxed ? 'text-body-sm py-10' : 'text-body-sm pt-8 pb-16';
  const inputClass = `${inputSizeClass} flex-1 min-w-0 rounded-none bg-transparent px-0 text-foreground placeholder:text-foreground-muted/60 focus:outline-none disabled:opacity-50 transition-colors duration-(--duration-quick) ease-(--ease-expo-out)`;
  const emailBorderClass = boxed
    ? errors.email ? 'border border-brand bg-surface px-16' : 'border border-foreground/25 bg-surface px-16 focus:border-foreground'
    : errors.email ? 'border-b border-brand' : 'border-b border-foreground/20 focus:border-foreground';

  return (
    <form
      ref={formRef}
      onSubmit={subscribed ? handleProfile : handleSignup}
      noValidate
      className={`flex flex-col gap-16 ${centered ? 'text-center' : ''} ${className}`}
    >
      {eyebrow || null}
      {subscribed ? profileDone ? successPanel || (
        <NewsletterConfirmation
          email={subscribedEmail}
          wantsPack={starterPackSources.has(source)}
          source={source || 'unknown'}
          onChangeAddress={() => {
            setEmail(subscribedEmail);
            setSubscribed(false);
            setProfileDone(false);
          }}
        />
      ) : (
        <>
          <div className="flex flex-col gap-6">
            <p className="text-body-sm text-foreground">
              {starterPackSources.has(source)
                ? 'Almost there - open the email from julian@annnimate.com and confirm. Your Starter Pack lands right after.'
                : 'Almost there - open the email from julian@annnimate.com and click confirm.'}
            </p>
            <p className="text-body-sm text-foreground/70">One quick thing: what should we call you?</p>
          </div>
          <div className="relative flex flex-col">
            <label htmlFor={firstNameId} className="sr-only">First name</label>
            <input
              id={firstNameId}
              type="text"
              autoComplete="given-name"
              placeholder="First name (optional)"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              disabled={savingProfile}
              autoFocus
              className={`${inputClass} border-b border-foreground/20 focus:border-foreground`}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-16">
            <button
              type="button"
              onClick={skipProfile}
              disabled={savingProfile}
              className="text-mono-sm text-foreground-muted transition-colors hover:text-foreground disabled:opacity-50"
            >Skip</button>
            <Button type="submit" theme="brand" size={buttonSize} loading={savingProfile} disabled={!firstName.trim()}>
              Save
            </Button>
          </div>
        </>
      ) : (
        <>
          <div className="relative flex flex-col">
            <label htmlFor={emailId} className={boxed && fieldLabel ? 'text-mono-sm mb-8 text-foreground' : 'sr-only'}>
              {boxed && fieldLabel || 'Your email'}
            </label>
            {errors.email ? (
              <p
                id={emailErrorId}
                role="alert"
                className={boxed ? 'text-mono-sm order-last mt-6 text-brand' : 'text-mono-sm absolute bottom-full left-0 right-0 mb-6 text-brand'}
              >
                {errors.email}
              </p>
            ) : null}
            <input
              ref={emailRef}
              id={emailId}
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder={emailPlaceholder}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (!trackedStart.current) {
                  trackedStart.current = true;
                  logger.track('newsletter_form_started', analyticsContext());
                }
                if (errors.email) setErrors(({ email, ...remaining }) => remaining);
              }}
              disabled={submitting}
              aria-invalid={errors.email ? 'true' : 'false'}
              aria-describedby={errors.email ? emailErrorId : undefined}
              className={`${inputClass} ${emailBorderClass}`}
            />
          </div>
          <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
            <label htmlFor={`${prefix}-newsletter-website`}>Website</label>
            <input
              ref={websiteRef}
              id={`${prefix}-newsletter-website`}
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>
          <div className="relative">
            <div className={compact ? 'flex flex-col gap-12' : centered ? 'flex flex-col items-center gap-16' : 'flex flex-wrap items-start justify-between gap-16'}>
              {consent === 'notice' ? (
                <p className="text-mono-sm m-0 max-w-[36ch] self-center text-foreground-muted">
                  {consentCopy?.before || 'By signing up you agree to the'}
                  {' '}
                  <NavLink href="/privacy" className="text-foreground">{consentCopy?.link || 'privacy policy'}</NavLink>
                  {consentCopy?.after || '.'}
                </p>
              ) : (
                <label htmlFor={policyId} className={`flex cursor-pointer items-center gap-8 self-start text-foreground-muted ${compact ? 'text-body-sm' : 'text-mono-sm'}`}>
                  <input
                    ref={policyRef}
                    id={policyId}
                    type="checkbox"
                    checked={acceptedPolicy}
                    onChange={(event) => {
                      setAcceptedPolicy(event.target.checked);
                      if (errors.policy && event.target.checked) setErrors(({ policy, ...remaining }) => remaining);
                    }}
                    disabled={submitting}
                    aria-invalid={errors.policy ? 'true' : 'false'}
                    aria-describedby={errors.policy ? policyErrorId : undefined}
                    className={`size-18 cursor-pointer appearance-none bg-transparent transition-colors checked:border-brand checked:bg-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-50 ${errors.policy ? 'border border-brand' : 'border border-foreground/30'}`}
                  />
                  <span className="inline-flex flex-wrap items-center gap-x-6">
                    <span>I agree to the</span>
                    <NavLink href="/privacy" className="text-foreground">privacy policy</NavLink>
                  </span>
                </label>
              )}
              <Button
                type="submit"
                theme="brand"
                size={buttonSize}
                loading={submitting}
                className={buttonFullWidth ? 'w-full' : compact ? 'self-end' : undefined}
              >
                {buttonLabel}
              </Button>
            </div>
            {errors.policy ? (
              <p id={policyErrorId} role="alert" className="text-mono-sm absolute left-0 right-0 top-full mt-8 text-brand">
                {errors.policy}
              </p>
            ) : null}
          </div>
        </>
      )}
    </form>
  );
}
