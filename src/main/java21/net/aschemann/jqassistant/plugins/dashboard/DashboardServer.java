package net.aschemann.jqassistant.plugins.dashboard;

import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.SimpleFileServer;

import java.io.IOException;
import java.io.InputStream;
import java.net.InetSocketAddress;
import java.nio.file.Files;
import java.nio.file.Path;

/**
 * JDK 21+ version: uses {@link SimpleFileServer} with a custom SPA fallback handler.
 * <p>
 * Overrides the base Java 17 implementation via Multi-Release JAR (META-INF/versions/21/).
 * <p>
 * Usage: {@code java -jar jqa-dashboard-plugin.jar [port]}
 */
public class DashboardServer {

    private static final int DEFAULT_PORT = 3000;
    private static final String STATIC_ROOT = "/static";

    public static void main(String[] args) throws IOException {
        int port = args.length > 0 ? Integer.parseInt(args[0]) : DEFAULT_PORT;
        Path webRoot = extractStaticResources();

        var fileHandler = SimpleFileServer.createFileHandler(webRoot);
        var server = HttpServer.create(new InetSocketAddress(port), 0);
        server.createContext("/", exchange -> {
            String path = exchange.getRequestURI().getPath();
            Path file = webRoot.resolve(path.substring(1)).normalize();
            if (file.startsWith(webRoot) && Files.isRegularFile(file)) {
                fileHandler.handle(exchange);
            } else {
                // SPA fallback: serve index.html for non-file routes
                byte[] content = Files.readAllBytes(webRoot.resolve("index.html"));
                exchange.getResponseHeaders().set("Content-Type", "text/html; charset=utf-8");
                exchange.sendResponseHeaders(200, content.length);
                exchange.getResponseBody().write(content);
                exchange.close();
            }
        });
        server.setExecutor(null); // default executor
        server.start();

        System.out.printf("jQAssistant Dashboard running at http://localhost:%d (JDK 21+ SimpleFileServer)%n", port);
        System.out.println("Press Ctrl+C to stop.");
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
