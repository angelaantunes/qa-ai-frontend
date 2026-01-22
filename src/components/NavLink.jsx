import { NavLink as RouterNavLink } from "react-router-dom";
import { forwardRef } from "react";

const NavLink = forwardRef(({ className, activeClassName, pendingClassName, to, children, ...props }, ref) => {
  return (
    <RouterNavLink
      ref={ref}
      to={to}
      className={({ isActive, isPending }) => {
        const classes = [className];
        if (isActive && activeClassName) classes.push(activeClassName);
        if (isPending && pendingClassName) classes.push(pendingClassName);
        return classes.filter(Boolean).join(" ");
      }}
      {...props}
    >
      {children}
    </RouterNavLink>
  );
});

NavLink.displayName = "NavLink";

export default NavLink;
