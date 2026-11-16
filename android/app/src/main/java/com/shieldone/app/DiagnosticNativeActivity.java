package com.shieldone.app;

import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.util.Log;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;

public class DiagnosticNativeActivity extends AppCompatActivity {
    private static final String TAG = "ShieldOneDiag";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        Log.i(TAG, "DiagnosticNativeActivity onCreate");

        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setPadding(40, 60, 40, 60);

        TextView title = new TextView(this);
        title.setText("TEST 1: Pure Native Android EditText");
        title.setTextSize(20);
        title.setPadding(0, 0, 0, 30);
        layout.addView(title);

        TextView status = new TextView(this);
        status.setText("Keystroke events will be logged by length only.");
        status.setTextSize(14);
        status.setPadding(0, 0, 0, 20);
        layout.addView(status);

        EditText editText = new EditText(this);
        editText.setHint("Tap and type here with Gboard...");
        editText.setTextSize(18);
        editText.setPadding(20, 20, 20, 20);

        editText.setOnFocusChangeListener(new View.OnFocusChangeListener() {
            @Override
            public void onFocusChange(View v, boolean hasFocus) {
                Log.i(TAG, "Native EditText onFocusChange: hasFocus=" + hasFocus);
            }
        });

        editText.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {
                Log.i(TAG, "Native EditText beforeTextChanged: start=" + start + " count=" + count + " after=" + after);
            }

            @Override
            public void onTextChanged(CharSequence s, int start, int before, int count) {
                Log.i(TAG, "Native EditText onTextChanged: length=" + s.length() + " count=" + count);
                status.setText("Current text length: " + s.length() + " characters");
            }

            @Override
            public void afterTextChanged(Editable s) {
                Log.i(TAG, "Native EditText afterTextChanged: length=" + s.length());
            }
        });

        layout.addView(editText);

        Button closeBtn = new Button(this);
        closeBtn.setText("Return to App");
        closeBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                finish();
            }
        });
        layout.addView(closeBtn);

        setContentView(layout);
    }
}
