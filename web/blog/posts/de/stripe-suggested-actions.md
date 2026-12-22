---
title: >
  WebBrain ist jetzt ein Stripe-Co-Pilot: Churn, Coupons, Preise und Dunning
slug: stripe-suggested-actions
sortOrder: -510
date: 2026-12-14
readTime: 5 min read
description: >
  Öffnen Sie das Stripe-Dashboard: Das Seitenpanel von WebBrain schlägt jetzt konkrete, wirkungsvolle Billing-Aktionen für die aktuelle Ansicht vor — Einstellungen zur Reduzierung von Churn optimieren, E-Mails gekündigter Kunden finden, ein Produkt oder einen Coupon hinzufügen, einen unveränderlichen Preis aktualisieren, eine Dunning-E-Mail in lockerem oder strengem Ton entwerfen und überfällige Rechnungen nachfassen — schreibgeschützt beim Entwerfen, genehmigungspflichtig bei Änderungen.
excerpt: >
  Die vorgeschlagenen Aktionen von WebBrain decken jetzt Stripe ab. Statt generischer E-Mail-Entwürfe agiert es als Co-Pilot für Billing: Churn-Optimierung, Win-back-Listen, Produkt- und Coupon-Erstellung, Aktualisierung unveränderlicher Preise, Dunning-E-Mails mit Ton-Optionen und Rechnungs-Nachfassaktionen — schreibgeschützt, wo möglich, und immer mit Rückfrage, bevor es Geld anfasst.
titleTag: >
  WebBrain als Stripe-Co-Pilot: Churn, Coupons, Preise, Dunning — WebBrain-Blog
ogTitle: >
  WebBrain ist jetzt ein Stripe-Co-Pilot
ogDescription: >
  Kontextbewusste Billing-Aktionen mit einem Klick auf dashboard.stripe.com — Churn-Optimierung, Win-back-Listen, Coupons, Preisaktualisierungen, Dunning-E-Mails und Rechnungs-Nachfassaktionen. Schreibgeschützt oder genehmigungspflichtig. Chrome und Firefox.
twitterTitle: >
  WebBrain ist jetzt ein Stripe-Co-Pilot
twitterDescription: >
  Stripe-Dashboard-Aktionen: Churn senken, gekündigte Kunden finden, Produkte und Coupons hinzufügen, Preise aktualisieren, Dunning-E-Mails entwerfen, Rechnungen nachfassen. Genehmigungspflichtig. Chrome und Firefox.
keywords:
  - WebBrain
  - Stripe
  - billing
  - churn
  - dunning
  - smart retries
  - coupon
  - payment link
  - subscriptions
  - invoices
  - browser agent
  - Chrome extension
tags:
  - Stripe
  - billing
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Ein neuer [Issue #335](https://github.com/webbrain-one/webbrain/issues/335)-Slice bringt WebBrain zu Stripe — und es geht nicht um generische E-Mail-Entwürfe.** Auf `dashboard.stripe.com` schlägt das Seitenpanel jetzt die konkreten, wirkungsvollen Maßnahmen für genau die Ansicht vor, in der Sie sind: **Billing zur Reduzierung von Churn optimieren** (Smart Retries, E-Mails zu Verlängerungen und fehlgeschlagenen Karten, Dunning-Intervalle, Kündigungsschutz im Customer Portal), **E-Mails gekündigter Kunden** für eine Win-back-Liste finden und **ein neues Produkt hinzufügen**. Bei einem Produkt: **einen Coupon hinzufügen**, **den Preis dieses Produkts aktualisieren** (Stripe-Preise sind unveränderlich, daher archiviert WebBrain den alten und setzt den neuen als Standard) und **einen Payment Link erstellen**. Bei einem Kunden oder Abonnement: **eine Dunning- / Win-back-E-Mail** in locker-freundlichem oder streng-formellem Ton entwerfen, **einen Rabatt zur Verhinderung von Churn anbieten** und **Testphase verlängern oder Abonnement pausieren**. Bei einer Rechnung: **eine überfällige Rechnung nachfassen** und **die Rechnung stornieren oder abschreiben**. Alles, was liest oder entwirft, ist ein schreibgeschützter Ask-Lauf; alles, was Geld verändert, läuft im Act-Modus und zeigt Ihnen die exakte Änderung, bevor es etwas erstellt, speichert, belastet oder gutschreibt — und wartet auf Ihre Genehmigung.
---

## Von Entwürfen zum Co-Piloten

Das wiederkehrende Feedback in Issue #335 war, dass ein Payment-Dashboard mehr verdient als „einen generischen E-Mail-Entwurf". Stripe ist der Ort, an dem ein Unternehmen tatsächlich gegen Churn kämpft und Geld einzieht, deshalb tritt WebBrain jetzt wie ein Operations-Co-Pilot auf: Es liest die aktuelle Ansicht und schlägt die konkrete, wertschöpfende Aktion vor, die diese Ansicht verlangt.

Die Erkennung folgt der Route auf `dashboard.stripe.com` — die Dashboard-Startseite und die Billing-Einstellungen, `/products/*`, `/customers/*`, `/subscriptions/*` und `/invoices/*` zeigen jeweils eigene Karten. Die Marketing-Site und täuschend ähnliche Hosts erhalten nichts.

## Was es vorschlägt, nach Bildschirm

- **Dashboard & Billing-Einstellungen** — *Billing zur Reduzierung von Churn optimieren* führt Sie durch Smart Retries, Kunden-E-Mails zu bevorstehenden Verlängerungen und fehlgeschlagenen Karten, sinnvolle Dunning-/Retry-Intervalle sowie Kündigungsschutz- und Pause-Optionen im Customer Portal. *E-Mails gekündigter Kunden finden* durchsucht kürzlich gekündigte Abonnements und erzeugt eine Win-back-Tabelle (E-Mail, Plan, Betrag, Churn-Datum, gefährdeter Umsatz). *Ein neues Produkt hinzufügen* erstellt das Produkt, seinen Preis und einen Payment Link.
- **Ein Produkt** — *Einen Coupon / Promo-Code hinzufügen* (prozentual oder fix, einmalig / wiederkehrend / dauerhaft), *den Preis dieses Produkts aktualisieren* — was Stripes unveränderliche Preise so behandelt, dass der alte Preis archiviert, der neue erstellt und als Standard gesetzt wird — und *einen Payment Link erstellen*.
- **Ein Kunde oder ein Abonnement** — *Eine Dunning- / Win-back-E-Mail entwerfen* in zwei von Ihnen wählbaren Tönen: **locker und freundlich** für Consumer/SaaS, **streng und formell** für Enterprise; *einen Rabatt zur Verhinderung von Churn anbieten*; und *Testphase verlängern oder Abonnement pausieren*.
- **Eine Rechnung** — *Eine überfällige Rechnung nachfassen* mit Betrag, Fälligkeitsdatum und Hosted Pay Link, und *die Rechnung stornieren oder abschreiben*.

## Schreibgeschützt, wo möglich, genehmigungspflichtig, wo nicht

Die Scan- und Entwurfsaktionen (E-Mails gekündigter Kunden finden, eine Dunning- oder Rechnungs-E-Mail entwerfen) sind schreibgeschützte Ask-Läufe: WebBrain liest das Dashboard mit `read_page` und sendet, erstattet oder klickt niemals. Die geführten Änderungen (Einstellungen optimieren, ein Produkt oder einen Coupon hinzufügen, einen Preis aktualisieren, einen Rabatt anwenden, verlängern oder pausieren, eine Rechnung stornieren) laufen im Act-Modus — und jede einzelne nennt Ihnen den aktuellen Wert, die exakte Änderung und den Klick, den es gleich ausführt, und **wartet dann auf Ihre Genehmigung**, bevor etwas erstellt, gespeichert, belastet oder gutgeschrieben wird. Geld bleibt Ihre Entscheidung.

## Verfügbarkeit

Chrome und Firefox, in WebBrain 50 und neuer. Dies ist der Stripe-Slice von [Issue #335](https://github.com/webbrain-one/webbrain/issues/335); die wissenschaftlichen, Programmer-, Studenten-, Rechts-, Medizin-, Finanz-, Patente-, Jobs-, Immobilien-, Nachrichten-, Reise- und Support-Slices sind davor ausgeliefert worden.
