import * as React from "react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ExpandMore } from "@mui/icons-material";

const cn = (...classes) => {
  return classes.filter(Boolean).join(" ");
};

const Accordion = AccordionPrimitive.Root;

const AccordionItem = React.forwardRef(
  ({ className, ...props }, ref) => (
    <AccordionPrimitive.Item
      ref={ref}
      style={{
        borderBottom: '1px solid #e0e0e0'
      }}
      {...props}
    />
  )
);
AccordionItem.displayName = "AccordionItem";

const AccordionTrigger = React.forwardRef(
  ({ className, children, ...props }, ref) => (
    <AccordionPrimitive.Header style={{ display: 'flex' }}>
      <AccordionPrimitive.Trigger
        ref={ref}
        style={{
          display: 'flex',
          flex: 1,
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 0',
          fontWeight: 500,
          cursor: 'pointer',
          border: 'none',
          background: 'transparent',
          textAlign: 'left',
          width: '100%'
        }}
        {...props}
      >
        {children}
        <ExpandMore 
          style={{
            fontSize: 20,
            flexShrink: 0,
            transition: 'transform 200ms',
          }}
          className="accordion-chevron"
        />
      </AccordionPrimitive.Trigger>
      <style>{`
        [data-state=open] .accordion-chevron {
          transform: rotate(180deg);
        }
      `}</style>
    </AccordionPrimitive.Header>
  )
);
AccordionTrigger.displayName = AccordionPrimitive.Trigger.displayName;

const AccordionContent = React.forwardRef(
  ({ className, children, ...props }, ref) => (
    <AccordionPrimitive.Content
      ref={ref}
      style={{
        overflow: 'hidden',
        fontSize: '0.875rem',
      }}
      {...props}
    >
      <div style={{ paddingBottom: '16px', paddingTop: 0 }}>{children}</div>
    </AccordionPrimitive.Content>
  )
);
AccordionContent.displayName = AccordionPrimitive.Content.displayName;

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
