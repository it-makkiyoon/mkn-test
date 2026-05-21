# EMPLOYEE_CONTACT_WORKFLOW_REPORT

## 1) ملخص الفكرة المنفذة
تم تنفيذ واجهة Workflow تفاعلية داخل شاشة المحادثة للموظف بحيث يمكن عرض أزرار إجراءات أسفل رسالة المساعد بناء على metadata القادمة من Backend.

التنفيذ يدعم نوعين من الإجراءات:
- client_action: ينفذ مباشرة في المتصفح (mailto / WhatsApp).
- workflow_action: يرسل Action Payload إلى Backend ضمن نفس المحادثة.

التنفيذ حافظ على المسار الحالي ولم يعِد بناء المحادثة من الصفر.

## 2) الملفات التي تم تعديلها أو إنشاؤها
- src/components/employee/layout/employee-shell.jsx
- src/components/employee/chat/chat-messages.jsx
- src/components/employee/chat/chat-message.jsx
- src/lib/api/conversations.js
- EMPLOYEE_CONTACT_WORKFLOW_REPORT.md

## 3) أين تم التعديل في Backend؟
لم يتم تعديل Backend ضمن هذه المهمة (Frontend only).

## 4) أين تم التعديل في Frontend؟
### employee-shell.jsx
- إضافة handleAssistantAction للتعامل مع الضغط على أزرار الرسائل.
- تنفيذ client_action عبر روابط mailto و wa.me.
- إرسال workflow_action إلى Backend عبر sendConversationMessage.
- دعم الوضع القديم mail_flow_choice بشكل backward-compatible.
- إضافة isActionLoading لمنع التكرار أثناء تنفيذ action.

### chat-messages.jsx
- تمرير metadata الكاملة لكل رسالة بدل ربط الأزرار بنمط قديم فقط.
- تمرير onAssistantAction و isActionLoading إلى ChatMessage.

### chat-message.jsx
- تحويل عرض الأزرار إلى نموذج عام مبني على metadata:
  - metadata.employee_contact_actions
  - metadata.actions (fallback)
- دعم render متعدد للأزرار أسفل رسالة المساعد بعد انتهاء typing effect.
- دعم Action Types:
  - open_email
  - open_whatsapp
  - send_email_draft
  - send_whatsapp_draft
  - compose_email
  - improve_draft
  - أي action workflow إضافي بنفس البنية.
- تطبيع رقم واتساب بإزالة الرموز غير الرقمية.
- استخدام encodeURIComponent في subject/body/text.
- إبقاء توافق مع legacy actions:
  - mailto_candidate
  - mail_flow_choice

### conversations.js
- توسيع payload في sendConversationMessage لإرسال:
  - message_type
  - action
  - employee_id
  - metadata
- الإبقاء على content و mail_choice (توافق رجعي).

## 5) شكل metadata/actions النهائي (مدعوم في الواجهة)
الواجهة تتوقع بنية مثل:

```json
{
  "employee_contact_actions": [
    {
      "type": "client_action",
      "action": "open_email",
      "label": "فتح البريد الإلكتروني",
      "email": "ayoub@example.com"
    },
    {
      "type": "workflow_action",
      "action": "compose_email",
      "label": "كتابة بريد إلكتروني",
      "employee_id": 15
    },
    {
      "type": "client_action",
      "action": "open_whatsapp",
      "label": "إرسال واتساب",
      "phone": "9665xxxxxxxx"
    }
  ]
}
```

وتدعم أيضًا fallback من metadata.actions بنفس الصيغة.

## 6) شرح Workflow State
حفظ وتغيير workflow state يتم في Backend. الواجهة أصبحت جاهزة لاستهلاك أي stage عبر actions المعادة في metadata، وإرسال workflow_action المناسب لاستمرار المسار.

## 7) كيف يتم فتح البريد الإلكتروني؟
- open_email: فتح mailto:email
- send_email_draft: فتح mailto مع subject و body
- الترميز: encodeURIComponent
- التنفيذ في Frontend فقط.

## 8) كيف يتم فتح واتساب؟
- open_whatsapp: فتح https://wa.me/{phone}
- send_whatsapp_draft: فتح https://wa.me/{phone}?text={encoded}
- يتم تنظيف phone لإزالة الرموز غير الرقمية.
- التنفيذ في Frontend فقط.

## 9) كيف يتم التعامل مع تغيير رأي المستخدم؟
تمكين هذا السلوك على الواجهة عبر workflow_action payload. القرار النصي (cancel/new question) وتنفيذ الإلغاء يبقى في Backend حسب state machine.

## 10) كيف يتم التعامل مع السؤال الجديد أثناء workflow؟
الواجهة لا تحبس المستخدم وتبقى ترسل الرسائل كالمعتاد. التحويل من workflow إلى RAG/intent آخر يتم في Backend. الواجهة جاهزة لاستقبال الرد الجديد وعرضه مع/بدون actions.

## 11) نتائج اختبار الحالات العشر
نتائج ضمن نطاق Frontend:
- Case 1: جاهز للعرض عند وصول employee_contact_actions من Backend. (Needs backend metadata)
- Case 2: منفذ (open_email).
- Case 3: منفذ (compose_email يرسل workflow_action).
- Case 4: منفذ بالواجهة عند وصول draft + actions من Backend.
- Case 5: منفذ (send_email_draft mailto subject/body).
- Case 6: منفذ (send_whatsapp_draft wa.me).
- Case 7: منفذ (improve_draft workflow_action).
- Case 8: يعتمد على Backend classification؛ الواجهة تدعمه عبر action/message loop.
- Case 9: يعتمد على Backend classification؛ الواجهة لا تمنع الخروج من السياق.
- Case 10: منفذ جزئيًا: الأزرار المعتمدة على email/phone تتعطل إذا البيانات غير متوفرة.

## 12) Needs Verification
- تأكيد أن Backend يعيد employee_contact_actions في metadata.
- تأكيد payload النهائي للـ action endpoint مطابق للتوقعات:
  - message_type: "action"
  - action: "compose_email" | "improve_draft" | غيرها
  - employee_id
- اختبار سيناريو end-to-end على البيئة المتصلة بالـ API.

## 13) تأكيد أن Backend لا يرسل بريدًا أو واتساب فعليًا
مؤكد في هذه المرحلة: التنفيذ Frontend فقط عبر mailto و wa.me links.

## 14) تأكيد أن بيانات الموظفين من قاعدة البيانات فقط
لا يوجد أي تعديل Frontend يمس مصدر بيانات الموظفين. العرض يعتمد على البيانات القادمة من Backend كما هي.

## 15) تأكيد أن RAG لم يتأثر
لم يتم تعديل أي مسار RAG في Frontend. التعديلات محصورة في rendering/actions وإرسال payload للإجراءات.
