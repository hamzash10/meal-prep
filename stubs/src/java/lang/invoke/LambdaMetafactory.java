package java.lang.invoke;
/** Only for the compiler, as core-lambda-stubs.jar of the Android SDK: D8 turns lambdas into classes. */
public class LambdaMetafactory {
    public static CallSite metafactory(MethodHandles.Lookup a, String b, MethodType c, MethodType d, MethodHandle e, MethodType f) { throw new RuntimeException(); }
    public static CallSite altMetafactory(MethodHandles.Lookup a, String b, MethodType c, Object... d) { throw new RuntimeException(); }
}
