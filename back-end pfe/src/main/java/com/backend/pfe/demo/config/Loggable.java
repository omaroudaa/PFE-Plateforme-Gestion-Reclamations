package com.backend.pfe.demo.config;

import java.lang.annotation.*;

@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface Loggable {
    String action();
    String entite() default "";
    String details() default "";
}
