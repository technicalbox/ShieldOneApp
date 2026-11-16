package com.shieldone.app;

import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputConnection;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.LinearLayout;
import androidx.appcompat.app.AppCompatActivity;

public class DiagnosticWebActivity extends AppCompatActivity {
    private static final String TAG = "ShieldOneDiag";
    private WebView webView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        Log.i(TAG, "DiagnosticWebActivity onCreate");

        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);

        Button returnBtn = new Button(this);
        returnBtn.setText("← Return to App");
        returnBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                finish();
            }
        });
        layout.addView(returnBtn);

        webView = new WebView(this) {
            @Override
            public InputConnection onCreateInputConnection(EditorInfo outAttrs) {
                Log.i(TAG, "DiagnosticWebActivity WebView onCreateInputConnection called: inputType=" +
                        (outAttrs != null ? Integer.toHexString(outAttrs.inputType) : "null"));
                return super.onCreateInputConnection(outAttrs);
            }

            @Override
            protected void onWindowVisibilityChanged(int visibility) {
                super.onWindowVisibilityChanged(visibility);
                Log.i(TAG, "DiagnosticWebActivity WebView onWindowVisibilityChanged: " + visibility);
            }
        };

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                Log.i(TAG, "DiagnosticWebActivity page finished loading: " + url);
            }
        });

        webView.setWebChromeClient(new WebChromeClient());

        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.MATCH_PARENT
        );
        layout.addView(webView, params);

        setContentView(layout);

        webView.loadUrl("file:///android_asset/public/minimal.html");
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.destroy();
        }
        super.onDestroy();
    }
}
