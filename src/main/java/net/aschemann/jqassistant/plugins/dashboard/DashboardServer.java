package net.aschemann.jqassistant.plugins.dashboard;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.InputStream;
import java.net.InetSocketAddress;
import java.nio.file.Files;
import java.nio.file.Path;

/**
 * Standalone HTTP server for the jQAssistant Dashboard SPA.
 * <p>
 * Extracts the embedded static files from the classpath and serves them
 * using {@link HttpServer} (available since JDK 1.6).
 * <p>
 * Usage: {@code java -jar jqa-dashboard-plugin.jar [port]}
 */
public class DashboardServer {

    private static final int DEFAULT_PORT = 3000;
    private static final String STATIC_ROOT = "/static";

    public static void main(String[] args) throws IOException {
        int port = args.length > 0 ? Integer.parseInt(args[0]) : DEFAULT_PORT;
        Path webRoot = extractStaticResources();

        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);
        server.createContext("/", exchange -> serveFile(exchange, webRoot));
        server.start();

        System.out.printf("jQAssistant Dashboard running at http://localhost:%d%n", port);
        System.out.println("Press Ctrl+C to stop.");
    }

    private static void serveFile(HttpExchange exchange, Path webRoot) throws IOException {
        String path = exchange.getRequestURI().getPath();
        if (path.equals("/")) path = "/index.html";

        Path file = webRoot.resolve(path.substring(1)).normalize();
        if (!file.startsWith(webRoot) || !Files.isRegularFile(file)) {
            // SPA fallback: serve index.html for non-file routes
            file = webRoot.resolve("index.html");
        }

        String contentType = guessContentType(file.getFileName().toString());
        byte[] content = Files.readAllBytes(file);

        exchange.getResponseHeaders().set("Content-Type", contentType);
        exchange.sendResponseHeaders(200, content.length);
        exchange.getResponseBody().write(content);
        exchange.close();
    }

    private static String guessContentType(String fileName) {
        if (fileName.endsWith(".html")) return "text/html; charset=utf-8";
        if (fileName.endsWith(".js")) return "application/javascript";
        if (fileName.endsWith(".css")) return "text/css";
        if (fileName.endsWith(".json")) return "application/json";
        if (fileName.endsWith(".svg")) return "image/svg+xml";
        if (fileName.endsWith(".png")) return "image/png";
        if (fileName.endsWith(".ico")) return "image/x-icon";
        if (fileName.endsWith(".woff2")) return "font/woff2";
        if (fileName.endsWith(".woff")) return "font/woff";
        return "application/octet-stream";
    }

    private static Path extractStaticResources() throws IOException {
        Path tempDir = Files.createTempDirectory("jqa-dashboard-");
        Runtime.getRuntime().addShutdownHook(new Thread(() -> deleteRecursive(tempDir)));

        try (InputStream listing = DashboardServer.class.getResourceAsStream(STATIC_ROOT + "/.filelist")) {
            if (listing != null) {
                String content = new String(listing.readAllBytes());
                for (String line : content.split("\n")) {
                    String entry = line.trim();
                    if (!entry.isEmpty()) {
                        extractResource(STATIC_ROOT + "/" + entry, tempDir);
                    }
                }
            } else {
                System.err.println("Warning: No .filelist found. Run 'mvn package' to build the full dashboard.");
                extractResource(STATIC_ROOT + "/index.html", tempDir);
            }
        }

        return tempDir;
    }

    private static void extractResource(String resourcePath, Path targetDir) throws IOException {
        try (InputStream in = DashboardServer.class.getResourceAsStream(resourcePath)) {
            if (in == null) return;
            String relativePath = resourcePath.substring(STATIC_ROOT.length() + 1);
            Path target = targetDir.resolve(relativePath);
            Files.createDirectories(target.getParent());
            Files.copy(in, target);
        }
    }

    private static void deleteRecursive(Path path) {
        try {
            if (Files.isDirectory(path)) {
                try (var entries = Files.list(path)) {
                    entries.forEach(DashboardServer::deleteRecursive);
                }
            }
            Files.deleteIfExists(path);
        } catch (IOException ignored) {
        }
    }
}
